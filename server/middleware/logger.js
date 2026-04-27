const logger = require('../utils/logger');

// ─── Request Logger middleware ────────────────────────────────────────────────
exports.requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      userId: req.user ? req.user._id : 'anonymous',
    };

    // Flag suspicious activity
    if (res.statusCode === 401 || res.statusCode === 403) {
      logger.warn(`[SUSPICIOUS] ${JSON.stringify(logData)}`);
    } else if (res.statusCode >= 500) {
      logger.error(`[SERVER_ERROR] ${JSON.stringify(logData)}`);
    } else {
      logger.http(`[REQUEST] ${JSON.stringify(logData)}`);
    }
  });

  next();
};

// ─── Async error wrapper ──────────────────────────────────────────────────────
exports.asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
