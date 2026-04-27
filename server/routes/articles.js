const express = require('express');
const router = express.Router();
const {
  getArticles,
  getArticleBySlug,
  createArticle,
  updateArticle,
  deleteArticle,
  getArticleStats,
} = require('../controllers/articleController');
const { protect, authorize } = require('../middleware/auth');
const { validateArticle } = require('../middleware/validate');

router.get('/stats', protect, authorize('admin'), getArticleStats);
router.get('/', getArticles);
router.get('/:slug', getArticleBySlug);
router.post('/', protect, authorize('admin'), validateArticle, createArticle);
router.put('/:id', protect, authorize('admin'), validateArticle, updateArticle);
router.delete('/:id', protect, authorize('admin'), deleteArticle);

module.exports = router;
