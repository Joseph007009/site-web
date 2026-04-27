const Article = require('../models/Article');
const Comment = require('../models/Comment');
const { asyncHandler } = require('../middleware/errorHandler');
const sanitizeHtml = require('sanitize-html');
const logger = require('../utils/logger');

// ─── Sanitize article content ─────────────────────────────────────────────────
const sanitizeContent = (content) => {
  return sanitizeHtml(content, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      'img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'pre', 'code', 'details', 'summary',
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ['src', 'alt', 'title', 'width', 'height'],
      code: ['class'],
      pre: ['class'],
      '*': ['id', 'class'],
    },
  });
};

// ─── GET /api/articles ────────────────────────────────────────────────────────
exports.getArticles = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    category,
    tags,
    search,
    status = 'published',
    articleType,
    sort = '-publishedAt',
  } = req.query;

  const query = {};

  // Only admins can see all statuses
  if (req.user && req.user.role === 'admin') {
    if (status !== 'all') query.status = status;
  } else {
    query.status = 'published';
  }

  if (category) query.category = category;
  if (articleType) query.articleType = articleType;
  if (tags) {
    const tagList = Array.isArray(tags) ? tags : tags.split(',');
    query.tags = { $in: tagList };
  }
  if (search) {
    query.$text = { $search: search };
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Article.countDocuments(query);

  const articles = await Article.find(query)
    .populate('author', 'username avatar')
    .populate('commentCount')
    .select('-content') // Exclude full content in listing
    .sort(sort)
    .skip(skip)
    .limit(Number(limit))
    .lean();

  res.json({
    success: true,
    data: {
      articles,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    },
  });
});

// ─── GET /api/articles/:slug ──────────────────────────────────────────────────
exports.getArticle = asyncHandler(async (req, res) => {
  const article = await Article.findOne({ slug: req.params.slug })
    .populate('author', 'username avatar bio')
    .populate('commentCount');

  if (!article) {
    return res.status(404).json({ success: false, message: 'Article not found' });
  }

  // Non-admins can only see published articles
  if (article.status !== 'published' && (!req.user || req.user.role !== 'admin')) {
    return res.status(404).json({ success: false, message: 'Article not found' });
  }

  // Increment views (non-blocking)
  article.incrementViews().catch(() => {});

  res.json({ success: true, data: article });
});

// ─── POST /api/articles ───────────────────────────────────────────────────────
exports.createArticle = asyncHandler(async (req, res) => {
  const {
    title, content, excerpt, category, tags, status,
    articleType, ctfMeta, attackMeta, coverImage,
  } = req.body;

  const article = await Article.create({
    title,
    content: sanitizeContent(content),
    excerpt,
    category,
    tags: tags || [],
    status: status || 'draft',
    articleType: articleType || 'standard',
    ctfMeta: ctfMeta || {},
    attackMeta: attackMeta || {},
    coverImage,
    author: req.user._id,
  });

  logger.info(`Article created: "${title}" by ${req.user.email}`);
  res.status(201).json({ success: true, data: article });
});

// ─── PUT /api/articles/:id ────────────────────────────────────────────────────
exports.updateArticle = asyncHandler(async (req, res) => {
  let article = await Article.findById(req.params.id);
  if (!article) {
    return res.status(404).json({ success: false, message: 'Article not found' });
  }

  // Only author or admin can update
  if (article.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to update this article' });
  }

  const allowedFields = [
    'title', 'content', 'excerpt', 'category', 'tags',
    'status', 'articleType', 'ctfMeta', 'attackMeta', 'coverImage',
  ];

  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = field === 'content' ? sanitizeContent(req.body[field]) : req.body[field];
    }
  });

  article = await Article.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate('author', 'username avatar');

  logger.info(`Article updated: ${req.params.id} by ${req.user.email}`);
  res.json({ success: true, data: article });
});

// ─── DELETE /api/articles/:id ─────────────────────────────────────────────────
exports.deleteArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) {
    return res.status(404).json({ success: false, message: 'Article not found' });
  }

  if (article.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this article' });
  }

  await article.deleteOne();
  // Delete all associated comments
  await Comment.deleteMany({ article: req.params.id });

  logger.info(`Article deleted: ${req.params.id} by ${req.user.email}`);
  res.json({ success: true, message: 'Article deleted' });
});

// ─── POST /api/articles/:id/like ─────────────────────────────────────────────
exports.toggleLike = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) {
    return res.status(404).json({ success: false, message: 'Article not found' });
  }

  const userId = req.user._id.toString();
  const liked = article.likes.map((id) => id.toString()).includes(userId);

  if (liked) {
    article.likes.pull(req.user._id);
  } else {
    article.likes.push(req.user._id);
  }

  await article.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: liked ? 'Like removed' : 'Article liked',
    liked: !liked,
    likesCount: article.likes.length,
  });
});

// ─── POST /api/articles/:id/bookmark ─────────────────────────────────────────
exports.toggleBookmark = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) {
    return res.status(404).json({ success: false, message: 'Article not found' });
  }

  const User = require('../models/User');
  const user = await User.findById(req.user._id);
  const bookmarked = user.bookmarks.map((id) => id.toString()).includes(req.params.id);

  if (bookmarked) {
    user.bookmarks.pull(req.params.id);
  } else {
    user.bookmarks.push(req.params.id);
  }

  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: bookmarked ? 'Bookmark removed' : 'Article bookmarked',
    bookmarked: !bookmarked,
  });
});

// ─── GET /api/articles/categories ─────────────────────────────────────────────
exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Article.aggregate([
    { $match: { status: 'published' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  res.json({ success: true, data: categories });
});

// ─── GET /api/articles/tags ───────────────────────────────────────────────────
exports.getTags = asyncHandler(async (req, res) => {
  const tags = await Article.aggregate([
    { $match: { status: 'published' } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 50 },
  ]);

  res.json({ success: true, data: tags });
});
