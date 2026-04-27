const User = require('../models/User');
const Article = require('../models/Article');

exports.getUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const total = await User.countDocuments();
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      users,
    });
  } catch (err) {
    next(err);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const articles = await Article.find({ author: req.params.id, status: 'published' })
      .select('title slug type difficulty readTime createdAt views')
      .populate('category', 'name color')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.status(200).json({ success: true, user, articles });
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const isSelf = req.user.id === req.params.id;
    const isAdmin = req.user.role === 'admin';

    if (!isSelf && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const allowedFields = ['username', 'bio', 'avatar'];
    if (isAdmin) allowedFields.push('role');

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await user.deleteOne();
    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

exports.toggleBookmark = async (req, res, next) => {
  try {
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const article = await Article.findById(req.params.articleId);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const user = await User.findById(req.params.id);
    const bookmarkIndex = user.bookmarks.findIndex(
      (b) => b.toString() === req.params.articleId
    );

    let action;
    if (bookmarkIndex > -1) {
      user.bookmarks.splice(bookmarkIndex, 1);
      action = 'removed';
    } else {
      user.bookmarks.push(req.params.articleId);
      action = 'added';
    }

    await user.save({ validateBeforeSave: false });
    res.status(200).json({ success: true, action, bookmarks: user.bookmarks });
  } catch (err) {
    next(err);
  }
};

exports.getUserBookmarks = async (req, res, next) => {
  try {
    if (req.user.id !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const user = await User.findById(req.params.id).populate({
      path: 'bookmarks',
      populate: [
        { path: 'author', select: 'username avatar' },
        { path: 'category', select: 'name color slug' },
      ],
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, bookmarks: user.bookmarks });
  } catch (err) {
    next(err);
  }
};
