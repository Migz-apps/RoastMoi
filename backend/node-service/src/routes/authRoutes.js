const express      = require('express');
const router       = express.Router();
const authController = require('../controllers/authController');
const auth           = require('../middleware/authMiddleware');
const { authLimiter }        = require('../middleware/rateLimiter');
const { validateEmailBasics } = require('../middleware/validator');

// ─── Signup Flow ──────────────────────────────────────────────────────────────
// Step 1: validate email domain then send OTP
router.post(
  '/signup/request-otp',
  authLimiter,
  validateEmailBasics,
  authController.requestSignupOTP
);

// Step 2: verify OTP and create account
router.post(
  '/signup/verify',
  authLimiter,
  authController.signup
);

// ─── Login Flow ───────────────────────────────────────────────────────────────
// Password or fingerprint — identifier can be username OR email
router.post(
  '/login',
  authLimiter,
  authController.login
);

// Dedicated fingerprint endpoint (same controller, kept separate for clarity)
router.post(
  '/login/fingerprint',
  authLimiter,
  authController.login
);

// ─── Session Management ───────────────────────────────────────────────────────
router.post('/logout',  authController.logout);
router.post('/refresh', authController.refresh);
router.get('/me',  auth, authController.getMe);

// ─── Social OAuth ─────────────────────────────────────────────────────────────
router.get('/google', authController.googleAuth);
router.get('/apple',  authController.appleAuth);

module.exports = router;