const express = require('express');
const router = express.Router();
const categoryMaterielController = require('../controllers/categoryMateriel.controller');
const { body } = require('express-validator');
const { ensureAuthenticated } = require('../middlewares/auth');

// Middleware to ensure user is authenticated
router.use(ensureAuthenticated);

// List all categories
router.get('/', categoryMaterielController.listCategories);

// Get all categories (API endpoint for dropdowns)
router.get('/api/list', categoryMaterielController.getAllCategories);

// Create new category
router.post('/', [
  body('code')
    .trim()
    .notEmpty().withMessage('Code is required')
    .isLength({ min: 2, max: 20 }).withMessage('Code must be between 2 and 20 characters'),
  body('designation')
    .trim()
    .notEmpty().withMessage('Designation is required')
    .isLength({ min: 2, max: 100 }).withMessage('Designation must be between 2 and 100 characters'),
  body('description')
    .trim()
    .isLength({ max: 500 }).withMessage('Description must not exceed 500 characters')
], categoryMaterielController.createCategory);

// Update category
router.post('/edit', [
  body('code')
    .trim()
    .notEmpty().withMessage('Code is required')
    .isLength({ min: 2, max: 20 }).withMessage('Code must be between 2 and 20 characters'),
  body('designation')
    .trim()
    .notEmpty().withMessage('Designation is required')
    .isLength({ min: 2, max: 100 }).withMessage('Designation must be between 2 and 100 characters'),
  body('description')
    .trim()
    .isLength({ max: 500 }).withMessage('Description must not exceed 500 characters')
], categoryMaterielController.updateCategory);

// Delete category
router.post('/delete', categoryMaterielController.deleteCategory);

module.exports = router;
