const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/prestation.controller');
const { ensureAuthenticated } = require('../middlewares/auth');

router.get('/', ensureAuthenticated, ctrl.listPrestations);
router.post('/generate-code', ensureAuthenticated, ctrl.generateCode);
router.post('/', ensureAuthenticated, ctrl.createPrestation);
router.post('/edit', ensureAuthenticated, ctrl.editPrestation);
router.post('/delete', ensureAuthenticated, ctrl.deletePrestation);

module.exports = router;
