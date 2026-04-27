const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleBookmark,
  getUserBookmarks,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), getUsers);
router.get('/:id', protect, getUserById);
router.put('/:id', protect, updateUser);
router.delete('/:id', protect, authorize('admin'), deleteUser);
router.post('/:id/bookmark/:articleId', protect, toggleBookmark);
router.get('/:id/bookmarks', protect, getUserBookmarks);

module.exports = router;
