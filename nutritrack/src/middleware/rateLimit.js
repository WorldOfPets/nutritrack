const rateLimit = require('express-rate-limit');
const config = require('../config/index');

/**
 * Global rate limiter: 100 requests per hour per IP.
 */
const globalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

/**
 * Strict rate limiter for /api/food/analyze: 10 requests per hour per user/IP.
 */
const analyzeLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.analyzeMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Analysis limit reached. Maximum 10 requests per hour.' },
  keyGenerator: (req) => {
    // Use userId if available, otherwise IP
    return req.user ? `user-${req.user.id}` : req.ip;
  },
});

module.exports = { globalLimiter, analyzeLimiter };
