const db       = require('../config/db');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const { sanitizeInput } = require('../utils/sanitizer');
const { sendOTPEmail }  = require('../services/mailService');
const { generateOTP, verifyOTP } = require('../services/otpService');

// ─── Token Generator ─────────────────────────────────────────────────────────
const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.REFRESH_SECRET,
    { expiresIn: '7d' }
  );
  return { accessToken, refreshToken };
};

// ─── Cookie Helper ────────────────────────────────────────────────────────────
const setAuthCookies = (res, accessToken, refreshToken) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    maxAge: 15 * 60 * 1000,           // 15 minutes
  });
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

// ─── Validation Helpers ───────────────────────────────────────────────────────
const EMAIL_REGEX    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{6,}$/;
const ALLOWED_DOMAINS = ['gmail.com', 'protonmail.com', 'tuta.com', 'hey.com'];

// ═══════════════════════════════════════════════════════════════════════════════
// SIGNUP — STEP 1: Validate then send OTP
// ═══════════════════════════════════════════════════════════════════════════════
exports.requestSignupOTP = async (req, res) => {
  const clean = sanitizeInput(req.body);
  const email = clean.email?.toLowerCase();

  if (!email || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({ message: 'Invalid email address.' });
  }

  const domain = email.split('@')[1];
  if (!ALLOWED_DOMAINS.includes(domain)) {
    return res.status(403).json({
      message: 'Arena accepts Gmail, Proton, Tuta or Hey only.',
    });
  }

  try {
    // Check if email already enrolled
    const [existing] = await db.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Identity already enrolled.' });
    }

    const otp = generateOTP(email);
    await sendOTPEmail(email, otp);

    res.json({ message: 'Verification code sent to your inbox.' });
  } catch (err) {
    console.error('OTP dispatch error:', err);
    res.status(500).json({ message: 'Post office error. Try again.' });
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// SIGNUP — STEP 2: Verify OTP and complete enrollment
// ═══════════════════════════════════════════════════════════════════════════════
exports.signup = async (req, res) => {
  const clean = sanitizeInput(req.body);
  const {
    username,
    otp,
    authMethod   = 'password',
    credential,
    acceptedRules,
  } = clean;
  const email    = clean.email?.toLowerCase();
  const password = clean.password;

  // ── Validate OTP ──────────────────────────────────────────────────────────
  if (!verifyOTP(email, otp)) {
    return res.status(400).json({ message: 'Invalid or expired code.' });
  }

  // ── Rules ─────────────────────────────────────────────────────────────────
  if (!acceptedRules) {
    return res.status(400).json({ message: 'Rules must be accepted.' });
  }

  // ── Alias ─────────────────────────────────────────────────────────────────
  if (!username || username.length < 3) {
    return res.status(400).json({ message: 'Alias must be at least 3 characters.' });
  }

  // ── Password (when not fingerprint) ───────────────────────────────────────
  if (authMethod === 'password') {
    if (!PASSWORD_REGEX.test(password)) {
      return res.status(400).json({ message: 'Identity rejected. Key requirements not met.' });
    }
  }

  try {
    // Uniqueness check
    const [existing] = await db.execute(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email, username]
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Identity or Alias already taken.' });
    }

    // Prepare credentials
    let hashedPassword = null;
    let passkeyBlob    = null;

    if (authMethod === 'fingerprint' && credential) {
      passkeyBlob = Buffer.from(credential, 'base64');
    } else {
      hashedPassword = await bcrypt.hash(password, 12);
    }

    // Insert user
    const [result] = await db.execute(
      'INSERT INTO users (username, email, password, auth_method, passkey_credential) VALUES (?, ?, ?, ?, ?)',
      [username, email, hashedPassword, authMethod, passkeyBlob]
    );
    const userId = result.insertId;

    // Issue tokens
    const { accessToken, refreshToken } = generateTokens({ id: userId, username });
    await db.execute(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
      [userId, refreshToken]
    );

    setAuthCookies(res, accessToken, refreshToken);
    res.status(201).json({ user: { id: userId, username } });

  } catch (err) {
    console.error('Enrollment error:', err);
    res.status(500).json({ message: 'Arena gate error during enrollment.' });
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// LOGIN — Password or Fingerprint, Username or Email
// ═══════════════════════════════════════════════════════════════════════════════
exports.login = async (req, res) => {
  const clean = sanitizeInput(req.body);
  // identifier = username OR email (frontend decides which to send)
  const identifier = clean.identifier?.toLowerCase().trim();
  const password   = clean.password;
  const authMethod = clean.authMethod || 'password';

  if (!identifier) {
    return res.status(400).json({ message: 'Identity is required.' });
  }

  try {
    // Look up by email OR username
    const [users] = await db.execute(
      'SELECT * FROM users WHERE email = ? OR username = ?',
      [identifier, identifier]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const user = users[0];

    // ── Account lockout check ──────────────────────────────────────────────
    if (user.lock_until && new Date(user.lock_until) > new Date()) {
      return res.status(403).json({ message: 'Identity locked. Try again later.' });
    }

    // ── Fingerprint path ───────────────────────────────────────────────────
    if (authMethod === 'fingerprint') {
      // Basic BLOB comparison — full WebAuthn verification happens in passkeyService
      const incomingBlob = Buffer.from(clean.credential || '', 'base64');
      if (!user.passkey_credential || !incomingBlob.equals(user.passkey_credential)) {
        return res.status(401).json({ message: 'Biometric mismatch.' });
      }
    } else {
      // ── Password path ──────────────────────────────────────────────────
      if (!password) {
        return res.status(400).json({ message: 'Security key is required.' });
      }

      const isMatch = await bcrypt.compare(password, user.password || '');
      if (!isMatch) {
        const newAttempts = (user.login_attempts || 0) + 1;

        if (newAttempts >= 5) {
          await db.execute(
            'UPDATE users SET login_attempts = ?, lock_until = DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id = ?',
            [newAttempts, user.id]
          );
          return res.status(403).json({ message: 'Too many attempts. Identity locked.' });
        }

        await db.execute(
          'UPDATE users SET login_attempts = ? WHERE id = ?',
          [newAttempts, user.id]
        );
        return res.status(401).json({ message: 'Invalid credentials.' });
      }
    }

    // ── Success: reset lockout, issue tokens ───────────────────────────────
    await db.execute(
      'UPDATE users SET login_attempts = 0, lock_until = NULL WHERE id = ?',
      [user.id]
    );

    const { accessToken, refreshToken } = generateTokens(user);
    await db.execute(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
      [user.id, refreshToken]
    );

    setAuthCookies(res, accessToken, refreshToken);
    res.json({ user: { id: user.id, username: user.username } });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Arena gate error.' });
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// REFRESH — Rotate access token silently
// ═══════════════════════════════════════════════════════════════════════════════
exports.refresh = async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({ message: 'Session expired. Log back in.' });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET);

    const [tokens] = await db.execute(
      'SELECT * FROM refresh_tokens WHERE token = ? AND user_id = ? AND revoked = FALSE AND expires_at > NOW()',
      [refreshToken, decoded.id]
    );

    if (tokens.length === 0) {
      return res.status(403).json({ message: 'Security protocol: Log in again.' });
    }

    const [users] = await db.execute(
      'SELECT id, username FROM users WHERE id = ?',
      [decoded.id]
    );
    if (users.length === 0) {
      return res.status(404).json({ message: 'Identity no longer exists.' });
    }

    const newAccessToken = jwt.sign(
      { id: users[0].id, username: users[0].username },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    res.cookie('accessToken', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000,
    });

    res.json({ message: 'Access restored.' });
  } catch (err) {
    res.status(403).json({ message: 'Invalid session logic.' });
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// GET ME — Return current user from cookie
// ═══════════════════════════════════════════════════════════════════════════════
exports.getMe = (req, res) => {
  res.json({ user: req.user });
};

// ═══════════════════════════════════════════════════════════════════════════════
// LOGOUT — Revoke tokens, clear cookies
// ═══════════════════════════════════════════════════════════════════════════════
exports.logout = async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  try {
    if (refreshToken) {
      await db.execute(
        'UPDATE refresh_tokens SET revoked = TRUE WHERE token = ?',
        [refreshToken]
      );
    }
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.json({ message: 'Identity purged.' });
  } catch (err) {
    res.status(500).json({ error: 'Evacuation failed.' });
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// SOCIAL AUTH PLACEHOLDERS (Google / Apple)
// Wire in passport.js or your OAuth lib when ready
// ═══════════════════════════════════════════════════════════════════════════════
exports.googleAuth = (req, res) => {
  // TODO: Implement Google OAuth flow
  res.status(501).json({ message: 'Google Auth coming soon.' });
};

exports.appleAuth = (req, res) => {
  // TODO: Implement Apple OAuth flow
  res.status(501).json({ message: 'Apple Auth coming soon.' });
};