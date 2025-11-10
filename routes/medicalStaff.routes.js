const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/medicalstaff.controller');
const { ensureAuthenticated } = require('../middlewares/auth');

router.get('/', ensureAuthenticated, ctrl.listMedicalStaff);
router.post('/', ensureAuthenticated, ctrl.createMedicalStaff);
router.post('/edit', ensureAuthenticated, ctrl.editMedicalStaff);
router.post('/delete', ensureAuthenticated, ctrl.deleteMedicalStaff);

module.exports = router;
