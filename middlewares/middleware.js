const User = require('../models/User');

// Middleware to check if the user is authenticated
module.exports.isLoggedIn = async (req, res, next) => {
  try {
    if (!req.isAuthenticated()) {
      req.session.returnTo = req.originalUrl;
      req.flash("error", "You must be signed in first!");
      return res.redirect("/auth/login");
    }

    // Optionally fetch unapproved users count for session (used in admin dashboard, etc.)
    const users = await User.find({ approved: false }).select('_id');
    req.session.newUsers = users.length;

    next();
  } catch (err) {
    console.error('Error in isLoggedIn middleware:', err);
    req.flash("error", "An error occurred, please try again.");
    return res.redirect("/auth/login");
  }
};

// Middleware to check if the logged-in user has admin privileges
module.exports.isAdmin = (req, res, next) => {
  if (!req.user || !Array.isArray(req.user.privileges) || !req.user.privileges.includes("admin")) {
    req.flash("error", "Vous n'êtes pas autorisé!"); // Adjust message localisation as needed
    return res.redirect('/');
  }
  next();
};

// Middleware to check if user has any of the given roles
module.exports.hasRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.isAuthenticated()) {
      if (req.originalUrl.startsWith('/api/')) {
        return res.status(401).json({ message: 'Unauthorized' });
      } else {
        req.flash("error", "You must be signed in first!");
        return res.redirect('/auth/login');
      }
    }

    const userRoles = req.user.roles || [];
    const isAllowed = allowedRoles.some(role => userRoles.includes(role));
    if (!isAllowed) {
      if (req.originalUrl.startsWith('/api/')) {
        return res.status(403).json({ message: 'Forbidden' });
      } else {
        req.flash("error", "Vous n'êtes pas autorisé!");
        return res.status(403).redirect('/');
      }
    }
    next();
  };
};
