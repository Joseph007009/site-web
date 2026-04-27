const rateLimit = require('express-rate-limit');
const logger = require('../utils/logger');

// Handler for when rate limit is hit
const rateLimitHandler = (req, res) => {
  logger.warn(`Rate limit exceeded from IP: ${req.ip} on path: ${req.path}`);
  res.status(429).json({
    success: false,
    message: 'Too many requests from this IP. Please try again later.',
  });
};

// ─── General API rate limiter ─────────────────────────────────────────────────
exports.apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
  skip: (req) => req.method === 'OPTIONS',
});

// ─── Auth routes limiter (stricter) ─────────────────────────────────────────
exports.authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
  skipSuccessfulRequests: true,
});

// ─── Comment creation limiter ─────────────────────────────────────────────────
exports.commentLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});
