const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/specialty.controller');
const { ensureAuthenticated } = require('../middlewares/auth');

router.get('/', ensureAuthenticated, ctrl.listSpecialties);

router.post('/', ensureAuthenticated, ctrl.createSpecialty);
router.post('/edit', ensureAuthenticated, ctrl.editSpecialty);
router.post('/delete', ensureAuthenticated, ctrl.deleteSpecialty);

module.exports = router;
