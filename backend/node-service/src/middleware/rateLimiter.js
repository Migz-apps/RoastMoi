const rateLimit = require('express-rate-limit');

// General protector for all API routes
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per window
    message: { message: "Too many requests from this identity. Try again later." },
    standardHeaders: true,
    legacyHeaders: false,
});

// Strict limiter for Auth routes (Login/Signup) to prevent Brute Force
const authLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // Limit each IP to 10 login/signup attempts per hour
    message: { message: "Security protocol: Too many authentication attempts. Access restricted for 1 hour." },
    standardHeaders: true,
    legacyHeaders: false,
});

module.exports = { globalLimiter, authLimiter };