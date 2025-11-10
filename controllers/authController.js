const User = require('../models/User');
const passport = require('passport');

// Show login page
exports.getLogin = (req, res) => {
    res.render('auth/login', { title: 'Login', page: 'login'  });
};

// Show registration page
exports.getRegister = (req, res) => {
    res.render('auth/register', { title: 'Register', page: 'register' });
};


exports.postLogin = passport.authenticate('local', {
    successRedirect: '/dashboard',
    failureRedirect: '/login',
    failureFlash: true
});


exports.postRegister = async (req, res) => {
    try {
        const { username, password, role, firstName, lastName, email, phone } = req.body;
        const user = new User({ username, password, role, firstName, lastName, email, phone });
        await user.save();
        req.flash('success', 'Registration successful!');
        res.redirect('/dashboard');
    } catch (err) {
        req.flash('error', 'Registration failed. ' + err.message);
        res.redirect('/register');
    }
};

exports.logout = (req, res) => {
    req.logout(err => {
        if (err) {
            req.flash('error', 'Logout error');
            return res.redirect('/');
        }
        req.flash('success', 'Logged out!');
        res.redirect('/login');
    });
};
