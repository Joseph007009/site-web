const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

// ─── Helper: Send token response ─────────────────────────────────────────────
const sendTokenResponse = (user, statusCode, res, message = 'Success') => {
  const token = user.getSignedJwt();

  res.status(statusCode).json({
    success: true,
    message,
    token,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
    },
  });
};

// ─── POST /api/auth/register ──────────────────────────────────────────────────
exports.register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  // Check if user already exists
  const existing = await User.findOne({ $or: [{ email }, { username }] });
  if (existing) {
    return res.status(400).json({
      success: false,
      message: existing.email === email ? 'Email already registered' : 'Username already taken',
    });
  }

  const user = await User.create({ username, email, password });
  logger.info(`New user registered: ${email}`);

  sendTokenResponse(user, 201, res, 'Account created successfully');
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user with password
  const user = await User.findOne({ email }).select('+password +loginAttempts +lockUntil');
  if (!user) {
    logger.warn(`Failed login attempt for non-existent email: ${email} from IP: ${req.ip}`);
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  // Check if account is locked
  if (user.isLocked) {
    logger.warn(`Login attempt on locked account: ${email}`);
    return res.status(401).json({
      success: false,
      message: 'Account temporarily locked due to multiple failed attempts. Try again in 2 hours.',
    });
  }

  // Check if account is active
  if (!user.isActive) {
    return res.status(401).json({ success: false, message: 'Account is disabled' });
  }

  // Verify password
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    await user.incrementLoginAttempts();
    logger.warn(`Failed login attempt for: ${email} from IP: ${req.ip}`);
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  // Reset login attempts on successful login
  await user.resetLoginAttempts();
  logger.info(`User logged in: ${email}`);

  sendTokenResponse(user, 200, res, 'Logged in successfully');
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('bookmarks', 'title slug category');
  res.json({ success: true, user });
});

// ─── PUT /api/auth/profile ────────────────────────────────────────────────────
exports.updateProfile = asyncHandler(async (req, res) => {
  const allowedUpdates = ['bio', 'avatar'];
  const updates = {};
  allowedUpdates.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user.id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, message: 'Profile updated', user });
});

// ─── PUT /api/auth/change-password ───────────────────────────────────────────
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Current and new password are required' });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({ success: false, message: 'New password must be at least 8 characters' });
  }

  const user = await User.findById(req.user.id).select('+password');
  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect' });
  }

  user.password = newPassword;
  await user.save();

  logger.info(`Password changed for user: ${user.email}`);
  res.json({ success: true, message: 'Password updated successfully' });
});

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
exports.logout = asyncHandler(async (req, res) => {
  // JWT is stateless - client discards token
  // For production, maintain a token blacklist in Redis
  res.json({ success: true, message: 'Logged out successfully' });
});
