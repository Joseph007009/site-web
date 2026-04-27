const express = require('express');
const router = express.Router();
const {
  getComments, createComment, updateComment, deleteComment,
  toggleLike, moderateComment,
} = require('../controllers/commentController');
const { protect, authorize } = require('../middleware/auth');
const { commentValidator, validate } = require('../middleware/validators');
const { commentLimiter } = require('../middleware/rateLimiter');

router.get('/', getComments);
router.post('/', protect, commentLimiter, commentValidator, validate, createComment);
router.put('/:id', protect, commentValidator, validate, updateComment);
router.delete('/:id', protect, deleteComment);
router.post('/:id/like', protect, toggleLike);
router.put('/:id/moderate', protect, authorize('admin'), moderateComment);

module.exports = router;
