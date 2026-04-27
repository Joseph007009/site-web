const express = require('express');
const router = express.Router();
const {
  getArticles, getArticle, createArticle, updateArticle, deleteArticle,
  toggleLike, toggleBookmark, getCategories, getTags,
} = require('../controllers/articleController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const { articleValidator, validate, paginationValidator } = require('../middleware/validators');

// Public routes
router.get('/categories', getCategories);
router.get('/tags', getTags);
router.get('/', optionalAuth, paginationValidator, validate, getArticles);
router.get('/:slug', optionalAuth, getArticle);

// Protected routes
router.post('/', protect, authorize('admin'), articleValidator, validate, createArticle);
router.put('/:id', protect, articleValidator, validate, updateArticle);
router.delete('/:id', protect, deleteArticle);
router.post('/:id/like', protect, toggleLike);
router.post('/:id/bookmark', protect, toggleBookmark);

module.exports = router;
