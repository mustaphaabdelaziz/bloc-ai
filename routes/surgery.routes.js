const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/surgery.controller');
const { ensureAuthenticated } = require('../middlewares/auth');

router.get('/', ensureAuthenticated, ctrl.listSurgeries);
router.get('/:id', ensureAuthenticated, ctrl.viewSurgery);
router.post('/', ensureAuthenticated, ctrl.createSurgery);
router.post('/update-status', ensureAuthenticated, ctrl.updateSurgeryStatus);
router.post('/lock', ensureAuthenticated, ctrl.lockSurgery);
router.post('/unlock', ensureAuthenticated, ctrl.unlockSurgery);
router.post('/delete', ensureAuthenticated, ctrl.deleteSurgery);

module.exports = router;
