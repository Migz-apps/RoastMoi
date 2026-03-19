const express = require('express');
const router = express.Router();
const { signup, login, logout, getMe, refresh } = require('../controllers/authController');
const auth = require('../middleware/authMiddleware');
const { authLimiter } = require( '../middleware/rateLimiter' );

router.post('/signup',authLimiter, signup);
router.post('/login', authLimiter, login);
router.post('/logout', authLimiter, logout);
router.get('/me', auth, getMe);
router.post('/refresh', authLimiter, refresh);

module.exports = router;