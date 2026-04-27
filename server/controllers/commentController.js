const Comment = require('../models/Comment');
const Article = require('../models/Article');
const { asyncHandler } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

// ─── GET /api/comments?articleId=:id ─────────────────────────────────────────
exports.getComments = asyncHandler(async (req, res) => {
  const { articleId, page = 1, limit = 20 } = req.query;

  if (!articleId) {
    return res.status(400).json({ success: false, message: 'articleId query param is required' });
  }

  const query = {
    article: articleId,
    parentComment: null, // Top-level comments only
    status: 'approved',
  };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Comment.countDocuments(query);

  const comments = await Comment.find(query)
    .populate('author', 'username avatar role')
    .populate({
      path: 'replies',
      match: { status: 'approved' },
      populate: { path: 'author', select: 'username avatar role' },
    })
    .sort('-createdAt')
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    data: {
      comments,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    },
  });
});

// ─── POST /api/comments ───────────────────────────────────────────────────────
exports.createComment = asyncHandler(async (req, res) => {
  const { content, articleId, parentCommentId } = req.body;

  // Verify article exists and is published
  const article = await Article.findById(articleId);
  if (!article || article.status !== 'published') {
    return res.status(404).json({ success: false, message: 'Article not found' });
  }

  // Verify parent comment exists if replying
  if (parentCommentId) {
    const parent = await Comment.findById(parentCommentId);
    if (!parent) {
      return res.status(404).json({ success: false, message: 'Parent comment not found' });
    }
  }

  const comment = await Comment.create({
    content,
    author: req.user._id,
    article: articleId,
    parentComment: parentCommentId || null,
    ipAddress: req.ip,
  });

  await comment.populate('author', 'username avatar role');
  logger.info(`Comment created on article ${articleId} by ${req.user.email}`);

  res.status(201).json({ success: true, data: comment });
});

// ─── PUT /api/comments/:id ────────────────────────────────────────────────────
exports.updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    return res.status(404).json({ success: false, message: 'Comment not found' });
  }

  // Only author can edit their own comment
  if (comment.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized to edit this comment' });
  }

  comment.content = req.body.content;
  comment.isEdited = true;
  comment.editedAt = new Date();
  await comment.save();
  await comment.populate('author', 'username avatar role');

  res.json({ success: true, data: comment });
});

// ─── DELETE /api/comments/:id ─────────────────────────────────────────────────
exports.deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    return res.status(404).json({ success: false, message: 'Comment not found' });
  }

  // Author or admin can delete
  if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
  }

  // Delete replies too
  await Comment.deleteMany({ parentComment: req.params.id });
  await comment.deleteOne();

  res.json({ success: true, message: 'Comment deleted' });
});

// ─── POST /api/comments/:id/like ─────────────────────────────────────────────
exports.toggleLike = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    return res.status(404).json({ success: false, message: 'Comment not found' });
  }

  const userId = req.user._id.toString();
  const liked = comment.likes.map((id) => id.toString()).includes(userId);

  if (liked) {
    comment.likes.pull(req.user._id);
  } else {
    comment.likes.push(req.user._id);
  }
  await comment.save({ validateBeforeSave: false });

  res.json({ success: true, liked: !liked, likesCount: comment.likes.length });
});

// ─── Admin: PUT /api/comments/:id/moderate ───────────────────────────────────
exports.moderateComment = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'approved', 'rejected', 'spam'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value' });
  }

  const comment = await Comment.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  ).populate('author', 'username');

  if (!comment) {
    return res.status(404).json({ success: false, message: 'Comment not found' });
  }

  logger.info(`Comment ${req.params.id} moderated to ${status} by admin ${req.user.email}`);
  res.json({ success: true, data: comment });
});
