const express           = require('express');
const router            = express.Router();
const authController    = require('../controllers/authController');
const passkeyController = require('../controllers/passkeyController');
const googleAuth        = require('../controllers/googleAuthController');
const auth              = require('../middleware/authMiddleware');
const { authLimiter, forgotPasswordLimiter } = require('../middleware/rateLimiter');
const { validateEmailBasics } = require('../middleware/validator');

// Signup
router.post('/signup/request-otp', authLimiter, validateEmailBasics, authController.requestSignupOTP);
router.post('/signup/verify',      authLimiter, authController.signup);

// Password login
router.post('/login', authLimiter, authController.login);

// Passkey / fingerprint
router.post('/passkey/register-options', passkeyController.registerOptions);
router.post('/passkey/register-verify',  passkeyController.registerVerify);
router.post('/passkey/login-options',    passkeyController.loginOptions);
router.post('/passkey/login-verify',     authLimiter, passkeyController.loginVerify);

// Password reset
router.post('/forgot-password', forgotPasswordLimiter, authController.forgotPassword);
router.post('/reset-password',  authLimiter,            authController.resetPassword);

// Session
router.post('/logout',  authController.logout);
router.post('/refresh', authController.refresh);
router.get('/me',  auth, authController.getMe);
router.get('/profile', auth, authController.getProfileOverview);
router.patch('/profile', auth, authController.updateProfile);
router.post('/profile/verify', auth, authController.requestVerificationBadge);

// Google OAuth
router.get('/google',          googleAuth.googleRedirect);
router.get('/google/callback', googleAuth.googleCallback);

// Apple (placeholder)
router.get('/apple', (req, res) =>
  res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=apple_coming_soon`)
);

module.exports = router;