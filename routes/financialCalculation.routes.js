const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/financialCalculation.controller');
const { ensureAuthenticated } = require('../middlewares/auth');

/**
 * Financial Calculation Routes
 */

// GET - Financial breakdown view
router.get('/surgeries/:id/financial-breakdown', ensureAuthenticated, ctrl.getFinancialBreakdown);

// GET - Financial report view
router.get('/surgeries/:id/financial-report', ensureAuthenticated, ctrl.getFinancialReport);

// GET - Financial breakdown JSON API
router.get('/api/surgeries/:id/financial-breakdown', ensureAuthenticated, ctrl.getFinancialBreakdownJSON);

// GET - Financial comparison
router.get('/surgeries/:id/financial-comparison', ensureAuthenticated, ctrl.getFinancialComparison);

// POST - Calculate from parameters
router.post('/api/calculate-financial-breakdown', ensureAuthenticated, ctrl.calculateFromParameters);

module.exports = router;
