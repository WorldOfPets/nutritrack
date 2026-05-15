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
  validate: { xForwardedForHeader: false, default: true },
});

/**
 * Helper: safe key generator that uses the default IP handling from express-rate-limit.
 */
const { defaultKeyGenerator } = rateLimit;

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
    if (req.user) {
      return `user-${req.user.id}`;
    }
    return defaultKeyGenerator(req);
  },
  validate: { xForwardedForHeader: false, default: true },
});

module.exports = { globalLimiter, analyzeLimiter };
