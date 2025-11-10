const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { ensureAuthenticated } = require('../middlewares/auth');

// All routes require authentication
router.use(ensureAuthenticated);

// Payment list and filtering
router.get('/', paymentController.listPayments);

// View payment details
router.get('/:id', paymentController.viewPayment);

// Generate payment for a surgery
router.post('/generate/:surgeryId', paymentController.generatePayment);

// Mark payment as paid
router.post('/:id/mark-paid', paymentController.markAsPaid);

// Add partial payment
router.post('/:id/partial-payment', paymentController.addPartialPayment);

// Reports
router.get('/reports/surgeons', paymentController.surgeonReport);
router.get('/reports/staff', paymentController.staffReport);

// Recalculate payments
router.post('/recalculate', paymentController.recalculatePayments);

// Configuration
router.get('/config/view', paymentController.viewConfig);
router.post('/config/update', paymentController.updateConfig);

// Contracts
router.get('/contracts/list', paymentController.listContracts);
router.post('/contracts/create', paymentController.createContract);
router.post('/contracts/:id/update', paymentController.updateContract);
router.delete('/contracts/:id/delete', paymentController.deleteContract);

module.exports = router;
