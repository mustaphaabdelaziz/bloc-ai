const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/dashboard.controller');
const { ensureAuthenticated } = require('../middlewares/auth');

router.get('/', ensureAuthenticated, ctrl.showDashboard);

module.exports = router;
