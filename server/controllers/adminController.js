const User = require('../models/User');
const Article = require('../models/Article');
const Comment = require('../models/Comment');
const { asyncHandler } = require('../middleware/errorHandler');
const logger = require('../utils/logger');
const path = require('path');
const fs = require('fs');

// ─── GET /api/admin/stats ─────────────────────────────────────────────────────
exports.getStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalArticles,
    publishedArticles,
    draftArticles,
    totalComments,
    pendingComments,
    topArticles,
    recentActivity,
  ] = await Promise.all([
    User.countDocuments(),
    Article.countDocuments(),
    Article.countDocuments({ status: 'published' }),
    Article.countDocuments({ status: 'draft' }),
    Comment.countDocuments(),
    Comment.countDocuments({ status: 'pending' }),
    Article.find({ status: 'published' })
      .sort('-views')
      .limit(5)
      .select('title slug views category publishedAt')
      .lean(),
    Article.find()
      .sort('-createdAt')
      .limit(10)
      .populate('author', 'username')
      .select('title status createdAt author category')
      .lean(),
  ]);

  // Total views
  const viewsAgg = await Article.aggregate([
    { $group: { _id: null, totalViews: { $sum: '$views' } } },
  ]);
  const totalViews = viewsAgg[0]?.totalViews || 0;

  // Category distribution
  const categoryStats = await Article.aggregate([
    { $match: { status: 'published' } },
    { $group: { _id: '$category', count: { $sum: 1 }, views: { $sum: '$views' } } },
    { $sort: { count: -1 } },
  ]);

  res.json({
    success: true,
    data: {
      users: { total: totalUsers },
      articles: {
        total: totalArticles,
        published: publishedArticles,
        draft: draftArticles,
        totalViews,
      },
      comments: { total: totalComments, pending: pendingComments },
      topArticles,
      recentActivity,
      categoryStats,
    },
  });
});

// ─── GET /api/admin/users ─────────────────────────────────────────────────────
exports.getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search, role } = req.query;
  const query = {};

  if (search) {
    query.$or = [
      { username: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (role) query.role = role;

  const skip = (Number(page) - 1) * Number(limit);
  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .select('-password')
    .sort('-createdAt')
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    data: { users, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } },
  });
});

// ─── PUT /api/admin/users/:id ─────────────────────────────────────────────────
exports.updateUser = asyncHandler(async (req, res) => {
  const { role, isActive } = req.body;
  const updates = {};

  if (role !== undefined && ['admin', 'visitor'].includes(role)) updates.role = role;
  if (isActive !== undefined) updates.isActive = Boolean(isActive);

  // Prevent removing own admin role
  if (req.params.id === req.user._id.toString() && role === 'visitor') {
    return res.status(400).json({ success: false, message: 'Cannot remove your own admin role' });
  }

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  logger.info(`Admin ${req.user.email} updated user ${user.email}: ${JSON.stringify(updates)}`);
  res.json({ success: true, data: user });
});

// ─── DELETE /api/admin/users/:id ──────────────────────────────────────────────
exports.deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  logger.warn(`Admin ${req.user.email} deleted user: ${user.email}`);
  res.json({ success: true, message: 'User deleted' });
});

// ─── GET /api/admin/logs ──────────────────────────────────────────────────────
exports.getLogs = asyncHandler(async (req, res) => {
  const { type = 'combined', lines = 100 } = req.query;
  const logsDir = path.join(__dirname, '../logs');
  const logFiles = {
    combined: 'combined.log',
    error: 'error.log',
    security: 'security.log',
  };

  const filename = logFiles[type] || 'combined.log';
  const filePath = path.join(logsDir, filename);

  if (!fs.existsSync(filePath)) {
    return res.json({ success: true, data: { logs: [], message: 'Log file not found yet' } });
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const logLines = content
    .trim()
    .split('\n')
    .filter(Boolean)
    .slice(-Number(lines))
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch (_) {
        return { raw: line };
      }
    })
    .reverse();

  res.json({ success: true, data: { logs: logLines, count: logLines.length } });
});

// ─── GET /api/admin/comments ──────────────────────────────────────────────────
exports.getComments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const query = {};
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Comment.countDocuments(query);
  const comments = await Comment.find(query)
    .populate('author', 'username email')
    .populate('article', 'title slug')
    .sort('-createdAt')
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    data: { comments, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } },
  });
});
