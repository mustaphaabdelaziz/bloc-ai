const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middlewares/auth');

// Show settings page
router.get('/', ensureAuthenticated, (req, res) => {
  res.render('auth/settings', {
    title: 'Settings',
    page: 'settings',
    user: req.user
  });
});

module.exports = router;