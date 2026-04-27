const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

// ─── Protect routes: Verify JWT ───────────────────────────────────────────────
exports.protect = async (req, res, next) => {
  let token;

  // Get token from Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_change_in_production');

    // Attach user to request (exclude password)
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }

    if (!user.isActive) {
      logger.warn(`Disabled account tried to access protected route: ${user.email}`);
      return res.status(401).json({ success: false, message: 'Account is disabled' });
    }

    req.user = user;
    next();
  } catch (err) {
    logger.warn(`Invalid token attempt from IP: ${req.ip}`);
    return res.status(401).json({ success: false, message: 'Not authorized, token invalid' });
  }
};

// ─── Optional auth: attach user if token present (public routes) ─────────────
exports.optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_change_in_production');
    const user = await User.findById(decoded.id).select('-password');
    if (user && user.isActive) req.user = user;
  } catch (_) {
    // Invalid token – just continue as unauthenticated
  }
  next();
};

// ─── Authorize roles ─────────────────────────────────────────────────────────
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    if (!roles.includes(req.user.role)) {
      logger.warn(`Unauthorized role access attempt by ${req.user.email} (role: ${req.user.role}) to ${req.path}`);
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route`,
      });
    }
    next();
  };
};
