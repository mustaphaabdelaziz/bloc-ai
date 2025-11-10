const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/patient.controller');
const { ensureAuthenticated } = require('../middlewares/auth');
const { body, validationResult } = require('express-validator');

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.flash('error', errors.array().map(e => e.msg).join('; '));
    return res.redirect('/patients');
  }
  next();
};

// Common validators for create/edit patient
const patientValidators = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('nationalId').trim().notEmpty().withMessage('National ID is required'),
  body('dateOfBirth').notEmpty().withMessage('Date of birth is required').isISO8601().toDate().withMessage('Date of birth must be a valid date'),
  body('gender').notEmpty().withMessage('Gender is required').isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('emergencyName').trim().notEmpty().withMessage('Emergency contact name is required'),
  body('emergencyRelationship').trim().notEmpty().withMessage('Emergency contact relationship is required'),
  body('emergencyPhone').trim().notEmpty().withMessage('Emergency contact phone is required'),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Email must be a valid email address'),
  body('bloodType').optional({ checkFalsy: true }).isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown']).withMessage('Invalid blood type')
];

router.get('/', ensureAuthenticated, ctrl.listPatients);
router.post('/', ensureAuthenticated, patientValidators, handleValidationErrors, ctrl.createPatient);
router.post('/edit', ensureAuthenticated, patientValidators, handleValidationErrors, ctrl.editPatient);
router.post('/delete', ensureAuthenticated, ctrl.deletePatient);

module.exports = router;

