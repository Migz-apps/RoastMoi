const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sanitizeInput } = require('../utils/sanitizer');

const generateTokens = (user) => {
  const accessToken = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: user.id }, process.env.REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

exports.signup = async (req, res) => {
  // Sanitize the body first
  const cleanData = sanitizeInput(req.body);
  const { username, password, acceptedRules } = cleanData;
  const email = cleanData.email?.toLowerCase();

  if (!acceptedRules) return res.status(400).json({ message: "Arena entry denied. Rules must be accepted." });
  if (!username || username.length < 3) return res.status(400).json({ message: "Alias must be at least 3 characters." });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) return res.status(400).json({ message: "Invalid identity format." });

  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{6,}$/;
  if (!passwordRegex.test(password)) {
    return res.status(400).json({ message: "Identity rejected. Key requirements not met." });
  }

  try {
    const [existing] = await db.execute('SELECT id FROM users WHERE email = ? OR username = ?', [email, username]);
    if (existing.length > 0) return res.status(400).json({ message: "Identity or Alias already taken." });

    const hashedPassword = await bcrypt.hash(password, 12);
    const [result] = await db.execute(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword]
    );

    const userId = result.insertId;
    const { accessToken, refreshToken } = generateTokens({ id: userId, username });

    await db.execute('INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))', [userId, refreshToken]);

    res.cookie('accessToken', accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 15 * 60 * 1000 });
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });

    res.status(201).json({ user: { id: userId, username } });
  } catch (err) {
    res.status(500).json({ message: "Arena gate error during enrollment." });
  }
};

exports.login = async (req, res) => {
  const cleanData = sanitizeInput(req.body);
  const email = cleanData.email?.toLowerCase();
  const password = cleanData.password;

  try {
    const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) return res.status(401).json({ message: "Invalid credentials." });

    const user = users[0];

    // Check Lockout Status
    if (user.lock_until && new Date(user.lock_until) > new Date()) {
      return res.status(403).json({ message: "Identity locked. Try again later." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      const newAttempts = (user.login_attempts || 0) + 1;
      if (newAttempts >= 5) {
        await db.execute('UPDATE users SET login_attempts = ?, lock_until = DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id = ?', [newAttempts, user.id]);
        return res.status(403).json({ message: "Too many attempts. Identity locked." });
      } else {
        await db.execute('UPDATE users SET login_attempts = ? WHERE id = ?', [newAttempts, user.id]);
        return res.status(401).json({ message: "Invalid credentials." });
      }
    }

    // Success: Clear attempts and lockout
    await db.execute('UPDATE users SET login_attempts = 0, lock_until = NULL WHERE id = ?', [user.id]);

    const { accessToken, refreshToken } = generateTokens(user);
    await db.execute('INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))', [user.id, refreshToken]);

    res.cookie('accessToken', accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 15 * 60 * 1000 });
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });

    res.json({ user: { id: user.id, username: user.username } });
  } catch (err) {
    res.status(500).json({ message: "Arena gate error." });
  }
};

// ... keep other functions (refresh, getMe, logout) as they were
exports.refresh = async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) return res.status(401).json({ message: "Session expired. Log back in." });

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
    const [tokens] = await db.execute(
      'SELECT * FROM refresh_tokens WHERE token = ? AND user_id = ? AND revoked = FALSE AND expires_at > NOW()',
      [refreshToken, decoded.id]
    );

    if (tokens.length === 0) return res.status(403).json({ message: "Security protocol: Log in again." });

    const [users] = await db.execute('SELECT id, username FROM users WHERE id = ?', [decoded.id]);
    if (users.length === 0) return res.status(404).json({ message: "Identity no longer exists." });

    const newAccessToken = jwt.sign({ id: users[0].id, username: users[0].username }, process.env.JWT_SECRET, { expiresIn: '15m' });

    res.cookie('accessToken', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000 
    });

    res.json({ message: "Access restored." });
  } catch (err) {
    res.status(403).json({ message: "Invalid session logic." });
  }
};

exports.getMe = async (req, res) => {
  res.json({ user: req.user });
};

exports.logout = async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  try {
    if (refreshToken) await db.execute('UPDATE refresh_tokens SET revoked = TRUE WHERE token = ?', [refreshToken]);
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.json({ message: "Identity purged." });
  } catch (err) {
    res.status(500).json({ error: "Evacuation failed." });
  }
};