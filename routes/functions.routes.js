const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middlewares/auth');
const functionController = require('../controllers/function.controller');

// Get next function code (for preview in frontend) - MUST be before /:id routes
router.get('/api/next-code', ensureAuthenticated, functionController.getNextFunctionCode);

// Get function by code (API) - MUST be before /:id routes
router.get('/api/code/:code', ensureAuthenticated, functionController.getFunctionByCode);

// Get function by ID (API) - used for loading in edit modal
router.get('/api/:id', ensureAuthenticated, functionController.getFunction);

// Display all functions
router.get('/', ensureAuthenticated, functionController.listFunctions);

// Create a new function (via form submission)
router.post('/', ensureAuthenticated, functionController.createFunction);

// Update a function (via form with method override)
router.post('/:id', ensureAuthenticated, functionController.updateFunction);

// Delete a function (via form with method override)
router.delete('/:id', ensureAuthenticated, functionController.deleteFunction);

// Also support PUT for direct API calls
router.put('/:id', ensureAuthenticated, functionController.updateFunction);

module.exports = router;