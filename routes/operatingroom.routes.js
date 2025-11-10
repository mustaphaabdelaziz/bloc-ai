const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/operatingroom.controller');
const { ensureAuthenticated } = require('../middlewares/auth');

router.get('/', ensureAuthenticated, ctrl.listRooms);
router.post('/', ensureAuthenticated, ctrl.createRoom);
router.post('/edit', ensureAuthenticated, ctrl.editRoom);
router.post('/delete', ensureAuthenticated, ctrl.deleteRoom);

module.exports = router;
