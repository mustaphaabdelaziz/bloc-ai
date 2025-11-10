exports.ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  req.flash('error', 'You must be logged in');
  res.redirect('/login');
};

exports.ensureRole = (role) => (req, res, next) => {
  if (req.isAuthenticated() && req.user.role === role) return next();
  req.flash('error', 'Unauthorized');
  res.status(403).redirect('/');
};
