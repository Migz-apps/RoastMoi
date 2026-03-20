const rateLimit = require('express-rate-limit');

// ─── Global limiter — all API routes ─────────────────────────────────────────
// 120 concurrent users × ~10 req/s average = ~1200 req/15min per IP is reasonable
// We set 300 to give real users headroom without allowing bots to hammer
const globalLimiter = rateLimit({
  windowMs:        15 * 60 * 1000, // 15 minutes
  max:             300,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { message: 'Too many requests. Try again shortly.' },
});

// ─── Auth limiter — login / signup / reset ────────────────────────────────────
// Tight: 15 attempts per hour per IP to prevent brute force
const authLimiter = rateLimit({
  windowMs:        60 * 60 * 1000, // 1 hour
  max:             15,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { message: 'Too many authentication attempts. Try again in 1 hour.' },
});

// ─── Forgot-password limiter — very tight to prevent email bombing ────────────
const forgotPasswordLimiter = rateLimit({
  windowMs:        60 * 60 * 1000, // 1 hour
  max:             5,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { message: 'Too many reset requests. Try again in 1 hour.' },
});

module.exports = { globalLimiter, authLimiter, forgotPasswordLimiter };