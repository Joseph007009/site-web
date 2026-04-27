const express = require('express');
const router = express.Router();
const {
  getStats, getUsers, updateUser, deleteUser, getLogs, getComments,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require authentication + admin role
router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/logs', getLogs);
router.get('/comments', getComments);

module.exports = router;
