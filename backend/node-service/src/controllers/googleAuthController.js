const passport     = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const db           = require('../config/db');
const { generateTokens } = require('../utils/tokenHelper');

const isProd   = process.env.NODE_ENV === 'production';
const FRONTEND = process.env.FRONTEND_URL || 'http://localhost:5173';

// ─── Cookie helper ────────────────────────────────────────────────────────────
const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie('accessToken', accessToken, {
    httpOnly: true, secure: isProd, sameSite: 'lax',
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true, secure: isProd, sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

// ─── Configure Passport Google Strategy ──────────────────────────────────────
passport.use(
  new GoogleStrategy(
    {
      clientID:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:  process.env.GOOGLE_CALLBACK_URL ||
                    'http://localhost:5000/api/auth/google/callback',
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const googleId = profile.id;
        const email    = profile.emails?.[0]?.value?.toLowerCase();
        const username = profile.displayName?.replace(/\s+/g, '_').slice(0, 25) ||
                         `user_${googleId.slice(0, 8)}`;

        // Check if user already exists by google_id OR email
        const [existing] = await db.execute(
          'SELECT * FROM users WHERE google_id = ? OR email = ?',
          [googleId, email]
        );

        if (existing.length > 0) {
          const user = existing[0];
          // Update google_id if they signed up with email before
          if (!user.google_id) {
            await db.execute(
              'UPDATE users SET google_id = ?, auth_method = ? WHERE id = ?',
              [googleId, 'social', user.id]
            );
          }
          return done(null, user);
        }

        // New user — create account
        // Handle username collision
        let finalUsername = username;
        const [taken] = await db.execute(
          'SELECT id FROM users WHERE username = ?', [finalUsername]
        );
        if (taken.length > 0) {
          finalUsername = `${username}_${googleId.slice(0, 5)}`;
        }

        const [result] = await db.execute(
          `INSERT INTO users (username, email, google_id, auth_method, password)
           VALUES (?, ?, ?, 'social', NULL)`,
          [finalUsername, email, googleId]
        );

        const newUser = { id: result.insertId, username: finalUsername };
        return done(null, newUser);
      } catch (err) {
        console.error('Google OAuth error:', err);
        return done(err, null);
      }
    }
  )
);

// Passport requires these even if we don't use sessions
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

// ─── Route Handlers ───────────────────────────────────────────────────────────

/**
 * GET /api/auth/google
 * Initiates the Google OAuth flow — redirects to Google's consent screen
 */
exports.googleRedirect = passport.authenticate('google', {
  scope: ['profile', 'email'],
  session: false,
});

/**
 * GET /api/auth/google/callback
 * Google redirects here after the user grants/denies permission
 */
exports.googleCallback = [
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${FRONTEND}/login?error=google_failed`,
  }),
  async (req, res) => {
    try {
      const user = req.user;
      const { accessToken, refreshToken } = generateTokens(user);

      await db.execute(
        'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
        [user.id, refreshToken]
      );

      setAuthCookies(res, accessToken, refreshToken);

      // Redirect back to the frontend home page
      res.redirect(`${FRONTEND}/?auth=success`);
    } catch (err) {
      console.error('Google callback error:', err);
      res.redirect(`${FRONTEND}/login?error=server_error`);
    }
  },
];