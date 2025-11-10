const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/material.controller');
const { ensureAuthenticated } = require('../middlewares/auth');

router.get('/', ensureAuthenticated, ctrl.listMaterials);
router.get('/:id', ensureAuthenticated, ctrl.showMaterial);
router.post('/', ensureAuthenticated, ctrl.createMaterial);
router.post('/edit', ensureAuthenticated, ctrl.editMaterial);
router.post('/delete', ensureAuthenticated, ctrl.deleteMaterial);
router.post('/:id/arrivals', ensureAuthenticated, ctrl.addArrival);
router.post('/:id/arrivals/:batchIndex/delete', ensureAuthenticated, ctrl.deleteArrival);
router.post('/:id/arrivals/:batchIndex/status', ensureAuthenticated, ctrl.updateBatchStatus);

module.exports = router;
