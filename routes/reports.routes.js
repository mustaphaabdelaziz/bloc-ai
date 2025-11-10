const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middlewares/auth');
const reportsController = require('../controllers/reports.controller');

// Main reports dashboard
router.get('/', ensureAuthenticated, reportsController.dashboard);

// Surgeon revenue summary with filters
router.get('/surgeon-revenue', ensureAuthenticated, reportsController.getSurgeonRevenueSummary);

// Medical staff participation with filters
router.get('/medical-staff-participation', ensureAuthenticated, reportsController.getMedicalStaffParticipation);

// Clinic share breakdown by payment method
router.get('/clinic-share-breakdown', ensureAuthenticated, reportsController.getClinicShareBreakdown);

// API endpoint for summary statistics
router.get('/api/summary-statistics', ensureAuthenticated, reportsController.getSummaryStatistics);

module.exports = router;