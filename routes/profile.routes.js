const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middlewares/auth');

// Show profile page
router.get('/', ensureAuthenticated, (req, res) => {
  res.render('auth/profile', {
    title: 'My Profile',
    page: 'profile',
    user: req.user
  });
});

module.exports = router;