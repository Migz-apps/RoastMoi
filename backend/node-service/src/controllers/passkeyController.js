const db = require('../config/db');
const {
  getRegistrationOptions,
  verifyRegistration,
  getAuthenticationOptions,
  verifyAuthentication,
} = require('../services/passkeyService');
const { generateTokens } = require('../utils/tokenHelper');

const setAuthCookies = (res, a, r) => {
  const p = process.env.NODE_ENV === 'production';
  res.cookie('accessToken',  a, { httpOnly:true, secure:p, sameSite:'lax', maxAge: 15*60*1000 });
  res.cookie('refreshToken', r, { httpOnly:true, secure:p, sameSite:'lax', maxAge: 7*24*60*60*1000 });
};

// ── Register options (called before sensor prompt) ──────────────────────────
exports.registerOptions = async (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ message: 'Username required.' });
  try {
    // Temporary user object — real id not needed until verify
    const options = await getRegistrationOptions({ id: `reg_${username}`, username });
    res.json(options);
  } catch (err) {
    console.error('registerOptions error:', err.message);
    res.status(500).json({ message: 'Could not start fingerprint registration.' });
  }
};

// ── Register verify (store credential in DB) ────────────────────────────────
exports.registerVerify = async (req, res) => {
  const { username, credential } = req.body;
  if (!username || !credential) return res.status(400).json({ message: 'Missing data.' });
  try {
    const { credentialID, credentialPublicKey } =
      await verifyRegistration(`reg_${username}`, credential);

    await db.execute(
      `UPDATE users
       SET credential_id=?, credential_public_key=?, credential_counter=0, auth_method='fingerprint'
       WHERE username=?`,
      [credentialID, credentialPublicKey, username]
    );
    res.json({ verified: true });
  } catch (err) {
    console.error('registerVerify error:', err.message);
    res.status(400).json({ message: 'Fingerprint not recognised.' });
  }
};

// ── Login options (called before sensor prompt) ─────────────────────────────
exports.loginOptions = async (req, res) => {
  const { identifier } = req.body;
  if (!identifier) return res.status(400).json({ message: 'Identity required.' });
  try {
    const [users] = await db.execute(
      'SELECT id, username, credential_id FROM users WHERE email=? OR username=?',
      [identifier.toLowerCase(), identifier]
    );
    if (users.length === 0) return res.status(404).json({ message: 'Identity not found.' });

    const options = await getAuthenticationOptions(users[0]);
    res.json(options);
  } catch (err) {
    console.error('loginOptions error:', err.message);
    res.status(500).json({ message: 'Could not start fingerprint login.' });
  }
};

// ── Login verify (check credential, issue session) ──────────────────────────
exports.loginVerify = async (req, res) => {
  const { identifier, credential } = req.body;
  if (!identifier || !credential) return res.status(400).json({ message: 'Missing data.' });
  try {
    const [users] = await db.execute(
      `SELECT id, username, credential_id, credential_public_key, credential_counter,
              lock_until, login_attempts
       FROM users WHERE email=? OR username=?`,
      [identifier.toLowerCase(), identifier]
    );
    if (users.length === 0) return res.status(401).json({ message: 'Invalid credentials.' });

    const user = users[0];
    if (user.lock_until && new Date(user.lock_until) > new Date()) {
      return res.status(403).json({ message: 'Identity locked. Try again later.' });
    }

    let authInfo;
    try {
      authInfo = await verifyAuthentication(user, credential);
    } catch (err) {
      const attempts = (user.login_attempts || 0) + 1;
      if (attempts >= 5) {
        await db.execute(
          'UPDATE users SET login_attempts=?, lock_until=DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id=?',
          [attempts, user.id]
        );
        return res.status(403).json({ message: 'Too many attempts. Identity locked.' });
      }
      await db.execute('UPDATE users SET login_attempts=? WHERE id=?', [attempts, user.id]);
      return res.status(401).json({ message: 'Fingerprint not recognised.' });
    }

    await db.execute(
      'UPDATE users SET credential_counter=?, login_attempts=0, lock_until=NULL WHERE id=?',
      [authInfo.newCounter, user.id]
    );

    const { accessToken, refreshToken } = generateTokens(user);
    await db.execute(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
      [user.id, refreshToken]
    );
    setAuthCookies(res, accessToken, refreshToken);
    res.json({ user: { id: user.id, username: user.username } });
  } catch (err) {
    console.error('loginVerify error:', err.message);
    res.status(500).json({ message: 'Invalid credentials.' });
  }
};