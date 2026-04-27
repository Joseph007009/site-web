const express = require('express');
const router = express.Router();
const {
  getCommentsByArticle,
  createComment,
  moderateComment,
  deleteComment,
} = require('../controllers/commentController');
const { protect, authorize } = require('../middleware/auth');
const { validateComment } = require('../middleware/validate');

router.get('/article/:articleId', getCommentsByArticle);
router.post('/', protect, validateComment, createComment);
router.put('/:id/moderate', protect, authorize('admin'), moderateComment);
router.delete('/:id', protect, deleteComment);

module.exports = router;
