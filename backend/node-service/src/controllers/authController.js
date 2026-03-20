const db       = require('../config/db');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const crypto   = require('crypto');
const { sanitizeInput }  = require('../utils/sanitizer');
const { sendOTPEmail, sendPasswordResetEmail } = require('../services/mailService');
const { generateOTP, verifyOTP } = require('../services/otpService');
const { generateTokens } = require('../utils/tokenHelper');

const EMAIL_REGEX    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{6,}$/;
const ALLOWED_DOMAINS = ['gmail.com', 'protonmail.com', 'tuta.com', 'hey.com'];

const setAuthCookies = (res, accessToken, refreshToken) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('accessToken',  accessToken,  { httpOnly: true, secure: isProd, sameSite: 'lax', maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: isProd, sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });
};

// ═══ SIGNUP STEP 1: send OTP ════════════════════════════════════════════════
exports.requestSignupOTP = async (req, res) => {
  const clean = sanitizeInput(req.body);
  const email = clean.email?.toLowerCase();

  if (!email || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({ message: 'Invalid email address.' });
  }
  const domain = email.split('@')[1];
  if (!ALLOWED_DOMAINS.includes(domain)) {
    return res.status(403).json({ message: 'Arena accepts Gmail, Proton, Tuta or Hey only.' });
  }

  try {
    const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Identity already enrolled.' });
    }
    const otp = generateOTP(email);

    try {
      await sendOTPEmail(email, otp);
    } catch (mailErr) {
      // Give a specific message instead of the generic "post office" one
      console.error('Mail error detail:', mailErr.message);
      return res.status(500).json({
        message: 'Could not send verification email. Check server mail config.',
        detail:  process.env.NODE_ENV !== 'production' ? mailErr.message : undefined,
      });
    }

    res.json({ message: 'Verification code sent to your inbox.' });
  } catch (err) {
    console.error('requestSignupOTP db error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// ═══ SIGNUP STEP 2: verify OTP + create account ════════════════════════════
exports.signup = async (req, res) => {
  const clean = sanitizeInput(req.body);
  const { username, otp, authMethod = 'password', credential, acceptedRules } = clean;
  const email    = clean.email?.toLowerCase();
  const password = clean.password;

  if (!verifyOTP(email, otp)) return res.status(400).json({ message: 'Invalid or expired code.' });
  if (!acceptedRules)         return res.status(400).json({ message: 'Rules must be accepted.' });
  if (!username || username.length < 3)  return res.status(400).json({ message: 'Alias must be at least 3 characters.' });
  if (username.length > 25)              return res.status(400).json({ message: 'Alias must be 25 characters or less.' });
  if (authMethod === 'password' && !PASSWORD_REGEX.test(password)) {
    return res.status(400).json({ message: 'Password needs: 6+ chars, at least 1 letter, 1 number & 1 symbol.' });
  }

  try {
    const [existing] = await db.execute(
      'SELECT id FROM users WHERE email = ? OR username = ?', [email, username]
    );
    if (existing.length > 0) return res.status(400).json({ message: 'Identity or Alias already taken.' });

    let hashedPassword = null;
    let passkeyBlob    = null;
    if (authMethod === 'fingerprint' && credential) {
      passkeyBlob = Buffer.from(credential, 'base64');
    } else if (authMethod === 'password') {
      hashedPassword = await bcrypt.hash(password, 12);
    }

    const [result] = await db.execute(
      'INSERT INTO users (username, email, password, auth_method, passkey_credential) VALUES (?, ?, ?, ?, ?)',
      [username, email, hashedPassword, authMethod, passkeyBlob]
    );
    const userId = result.insertId;

    const { accessToken, refreshToken } = generateTokens({ id: userId, username });
    await db.execute(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
      [userId, refreshToken]
    );
    setAuthCookies(res, accessToken, refreshToken);
    res.status(201).json({ user: { id: userId, username } });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Enrollment failed. Please try again.' });
  }
};

// ═══ LOGIN (password) ═══════════════════════════════════════════════════════
exports.login = async (req, res) => {
  const clean      = sanitizeInput(req.body);
  const identifier = clean.identifier?.toLowerCase().trim();
  const password   = clean.password;

  if (!identifier) return res.status(400).json({ message: 'Identity is required.' });
  if (!password)   return res.status(400).json({ message: 'Security key is required.' });

  try {
    const [users] = await db.execute(
      'SELECT * FROM users WHERE email = ? OR username = ?', [identifier, identifier]
    );
    if (users.length === 0) return res.status(401).json({ message: 'Invalid credentials.' });

    const user = users[0];

    if (user.lock_until && new Date(user.lock_until) > new Date()) {
      return res.status(403).json({ message: 'Identity locked. Try again later.' });
    }

    const isMatch = await bcrypt.compare(password, user.password || '');
    if (!isMatch) {
      const attempts = (user.login_attempts || 0) + 1;
      if (attempts >= 5) {
        await db.execute(
          'UPDATE users SET login_attempts=?, lock_until=DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id=?',
          [attempts, user.id]
        );
        return res.status(403).json({ message: 'Too many attempts. Identity locked.' });
      }
      await db.execute('UPDATE users SET login_attempts=? WHERE id=?', [attempts, user.id]);
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    await db.execute('UPDATE users SET login_attempts=0, lock_until=NULL WHERE id=?', [user.id]);
    const { accessToken, refreshToken } = generateTokens(user);
    await db.execute(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
      [user.id, refreshToken]
    );
    setAuthCookies(res, accessToken, refreshToken);
    res.json({ user: { id: user.id, username: user.username } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Invalid credentials.' });
  }
};

// ═══ FORGOT PASSWORD ════════════════════════════════════════════════════════
exports.forgotPassword = async (req, res) => {
  const clean = sanitizeInput(req.body);
  const email = clean.email?.toLowerCase();
  const SAFE  = { message: 'If that identity exists, a reset link is on its way.' };

  if (!email || !EMAIL_REGEX.test(email)) return res.status(200).json(SAFE);

  try {
    const [users] = await db.execute('SELECT id FROM users WHERE email=?', [email]);
    if (users.length === 0) return res.status(200).json(SAFE);

    const resetToken  = crypto.randomBytes(32).toString('hex');
    const resetExpiry = new Date(Date.now() + 60 * 60 * 1000);
    await db.execute(
      'UPDATE users SET reset_token=?, reset_token_expiry=? WHERE email=?',
      [resetToken, resetExpiry, email]
    );

    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;
    await sendPasswordResetEmail(email, resetLink);
    res.status(200).json(SAFE);
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(200).json(SAFE);
  }
};

// ═══ RESET PASSWORD ═════════════════════════════════════════════════════════
exports.resetPassword = async (req, res) => {
  const clean = sanitizeInput(req.body);
  const { token, password } = clean;

  if (!token || !password) return res.status(400).json({ message: 'Invalid reset request.' });
  if (!PASSWORD_REGEX.test(password)) {
    return res.status(400).json({ message: 'Password needs: 6+ chars, at least 1 letter, 1 number & 1 symbol.' });
  }

  try {
    const [users] = await db.execute(
      'SELECT id FROM users WHERE reset_token=? AND reset_token_expiry > NOW()', [token]
    );
    if (users.length === 0) return res.status(400).json({ message: 'Reset link is invalid or expired.' });

    const hashed = await bcrypt.hash(password, 12);
    await db.execute(
      'UPDATE users SET password=?, reset_token=NULL, reset_token_expiry=NULL, login_attempts=0, lock_until=NULL WHERE id=?',
      [hashed, users[0].id]
    );
    await db.execute('UPDATE refresh_tokens SET revoked=TRUE WHERE user_id=?', [users[0].id]);
    res.json({ message: 'Key updated. You may now enter.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: 'Could not reset key. Try again.' });
  }
};

// ═══ REFRESH ════════════════════════════════════════════════════════════════
exports.refresh = async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) return res.status(401).json({ message: 'Session expired.' });
  try {
    const decoded = jwt.verify(token, process.env.REFRESH_SECRET);
    const [tokens] = await db.execute(
      'SELECT * FROM refresh_tokens WHERE token=? AND user_id=? AND revoked=FALSE AND expires_at>NOW()',
      [token, decoded.id]
    );
    if (tokens.length === 0) return res.status(403).json({ message: 'Log in again.' });

    const [users] = await db.execute('SELECT id, username FROM users WHERE id=?', [decoded.id]);
    if (users.length === 0) return res.status(404).json({ message: 'Identity not found.' });

    const newAccess = jwt.sign({ id: users[0].id, username: users[0].username }, process.env.JWT_SECRET, { expiresIn: '15m' });
    const isProd = process.env.NODE_ENV === 'production';
    res.cookie('accessToken', newAccess, { httpOnly: true, secure: isProd, sameSite: 'lax', maxAge: 15 * 60 * 1000 });
    res.json({ message: 'Access restored.' });
  } catch {
    res.status(403).json({ message: 'Invalid session.' });
  }
};

exports.getMe  = (req, res) => res.json({ user: req.user });

exports.logout = async (req, res) => {
  const token = req.cookies.refreshToken;
  try {
    if (token) await db.execute('UPDATE refresh_tokens SET revoked=TRUE WHERE token=?', [token]);
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.json({ message: 'Identity purged.' });
  } catch {
    res.status(500).json({ error: 'Logout failed.' });
  }
};