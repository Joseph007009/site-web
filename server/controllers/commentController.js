const { validationResult } = require('express-validator');
const Comment = require('../models/Comment');

exports.getCommentsByArticle = async (req, res, next) => {
  try {
    const comments = await Comment.find({
      article: req.params.articleId,
      status: 'approved',
      parentComment: null,
    })
      .populate('author', 'username avatar')
      .sort({ createdAt: 1 })
      .lean();

    const commentIds = comments.map((c) => c._id);
    const replies = await Comment.find({
      article: req.params.articleId,
      status: 'approved',
      parentComment: { $in: commentIds },
    })
      .populate('author', 'username avatar')
      .sort({ createdAt: 1 })
      .lean();

    const commentMap = comments.map((comment) => ({
      ...comment,
      replies: replies.filter(
        (r) => r.parentComment && r.parentComment.toString() === comment._id.toString()
      ),
    }));

    res.status(200).json({ success: true, count: commentMap.length, comments: commentMap });
  } catch (err) {
    next(err);
  }
};

exports.createComment = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { content, articleId, parentComment } = req.body;
    const comment = await Comment.create({
      content,
      article: articleId,
      author: req.user.id,
      parentComment: parentComment || null,
    });

    await comment.populate('author', 'username avatar');
    res.status(201).json({ success: true, comment });
  } catch (err) {
    next(err);
  }
};

exports.moderateComment = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('author', 'username avatar');

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    res.status(200).json({ success: true, comment });
  } catch (err) {
    next(err);
  }
};

exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const isAuthor = comment.author.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Comment.deleteMany({ parentComment: comment._id });
    await comment.deleteOne();

    res.status(200).json({ success: true, message: 'Comment deleted' });
  } catch (err) {
    next(err);
  }
};
