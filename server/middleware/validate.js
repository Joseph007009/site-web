const { body } = require('express-validator');

exports.validateRegister = [
  body('username')
    .trim()
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username can only contain letters, numbers and underscores'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain uppercase, lowercase, and a number'),
];

exports.validateLogin = [
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

exports.validateUpdatePassword = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain uppercase, lowercase, and a number'),
];

exports.validateArticle = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('content').notEmpty().withMessage('Content is required'),
  body('category').notEmpty().withMessage('Category is required').isMongoId().withMessage('Invalid category ID'),
  body('type').isIn(['article', 'ctf-writeup', 'attack-analysis']).withMessage('Invalid article type'),
  body('status').optional().isIn(['draft', 'published']).withMessage('Invalid status'),
  body('difficulty').optional({ nullable: true }).isIn(['easy', 'medium', 'hard', 'insane', null]).withMessage('Invalid difficulty'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
];

exports.validateComment = [
  body('content').trim().notEmpty().withMessage('Comment content is required').isLength({ max: 2000 }),
  body('articleId').notEmpty().withMessage('Article ID is required').isMongoId(),
  body('parentComment').optional({ nullable: true }).isMongoId().withMessage('Invalid parent comment ID'),
];

exports.validateCategory = [
  body('name').trim().notEmpty().withMessage('Category name is required').isLength({ max: 50 }),
  body('color').optional().matches(/^#([0-9A-Fa-f]{3}){1,2}$/).withMessage('Color must be a valid hex code'),
  body('description').optional().isLength({ max: 300 }),
];
