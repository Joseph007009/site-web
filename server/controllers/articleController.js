const { validationResult } = require('express-validator');
const Article = require('../models/Article');
const Category = require('../models/Category');
const xss = require('xss');

exports.getArticles = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const filter = {};
    if (!req.query.all || req.query.all !== 'true') {
      filter.status = 'published';
    }

    if (req.query.category) filter.category = req.query.category;
    if (req.query.type) filter.type = req.query.type;
    if (req.query.difficulty) filter.difficulty = req.query.difficulty;
    if (req.query.tags) filter.tags = { $in: req.query.tags.split(',') };

    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    const total = await Article.countDocuments(filter);
    const articles = await Article.find(filter)
      .populate('author', 'username avatar')
      .populate('category', 'name slug color icon')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      count: articles.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      articles,
    });
  } catch (err) {
    next(err);
  }
};

exports.getArticleBySlug = async (req, res, next) => {
  try {
    const article = await Article.findOne({ slug: req.params.slug })
      .populate('author', 'username avatar bio')
      .populate('category', 'name slug color icon');

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    article.views += 1;
    await article.save({ validateBeforeSave: false });

    const related = await Article.find({
      category: article.category._id,
      status: 'published',
      _id: { $ne: article._id },
    })
      .select('title slug type difficulty readTime createdAt')
      .populate('category', 'name color')
      .limit(4)
      .lean();

    res.status(200).json({ success: true, article, related });
  } catch (err) {
    next(err);
  }
};

exports.createArticle = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const data = { ...req.body, author: req.user.id };
    if (data.content) data.content = xss(data.content);

    const article = await Article.create(data);
    await article.populate('author', 'username avatar');
    await article.populate('category', 'name slug color icon');

    if (article.status === 'published') {
      await Category.findByIdAndUpdate(article.category, { $inc: { articleCount: 1 } });
    }

    res.status(201).json({ success: true, article });
  } catch (err) {
    next(err);
  }
};

exports.updateArticle = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const existing = await Article.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const wasPublished = existing.status === 'published';
    const data = { ...req.body };
    if (data.content) data.content = xss(data.content);

    Object.assign(existing, data);
    await existing.save();

    const isNowPublished = existing.status === 'published';
    if (!wasPublished && isNowPublished) {
      await Category.findByIdAndUpdate(existing.category, { $inc: { articleCount: 1 } });
    } else if (wasPublished && !isNowPublished) {
      await Category.findByIdAndUpdate(existing.category, { $inc: { articleCount: -1 } });
    }

    await existing.populate('author', 'username avatar');
    await existing.populate('category', 'name slug color icon');

    res.status(200).json({ success: true, article: existing });
  } catch (err) {
    next(err);
  }
};

exports.deleteArticle = async (req, res, next) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    if (article.status === 'published') {
      await Category.findByIdAndUpdate(article.category, { $inc: { articleCount: -1 } });
    }

    await article.deleteOne();
    res.status(200).json({ success: true, message: 'Article deleted' });
  } catch (err) {
    next(err);
  }
};

exports.getArticleStats = async (req, res, next) => {
  try {
    const totalArticles = await Article.countDocuments();
    const published = await Article.countDocuments({ status: 'published' });
    const drafts = await Article.countDocuments({ status: 'draft' });
    const ctfWriteups = await Article.countDocuments({ type: 'ctf-writeup' });
    const attackAnalysis = await Article.countDocuments({ type: 'attack-analysis' });
    const totalViews = await Article.aggregate([
      { $group: { _id: null, total: { $sum: '$views' } } },
    ]);

    const byCategory = await Article.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo',
        },
      },
      { $unwind: '$categoryInfo' },
      { $project: { name: '$categoryInfo.name', color: '$categoryInfo.color', count: 1 } },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalArticles,
        published,
        drafts,
        ctfWriteups,
        attackAnalysis,
        totalViews: totalViews[0]?.total || 0,
        byCategory,
      },
    });
  } catch (err) {
    next(err);
  }
};
