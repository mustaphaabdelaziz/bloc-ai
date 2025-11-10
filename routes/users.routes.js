const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middlewares/auth');

// Show users page
router.get('/', ensureAuthenticated, (req, res) => {
  res.render('users/index', {
    title: 'User Management',
    page: 'users'
  });
});

module.exports = router;