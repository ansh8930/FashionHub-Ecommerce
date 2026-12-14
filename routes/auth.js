const express = require('express');
const router = express.Router();
const passport = require('passport');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const { wrap, ensureAuthenticated, ensureAdmin, positiveInt, money, validId, loginLimiter } = require('../middleware/common');

// 5. Registration, login and logout
router.get('/register', (req, res) => {
    res.render('register', { error: null });
});

router.post('/register', loginLimiter, wrap(async (req, res) => {
    const { name, email, password } = req.body;

    const invalidInput =
        typeof name !== 'string' || !name.trim() ||
        typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email) ||
        typeof password !== 'string' || password.length < 8;

    if (invalidInput) {
        return res.status(400).render('register', {
            error: 'Enter a name, valid email and password of 8+ characters'
        });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (await User.exists({ email: normalizedEmail })) {
        return res.status(409).render('register', {
            error: 'Email already registered'
        });
    }

    await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: await bcrypt.hash(password, 12)
    });

    res.redirect('/login');
}));

router.get('/login', (req, res) => {
    res.render('login', { error: null });
});

router.post('/login', loginLimiter, (req, res, next) => {
    passport.authenticate('local', (error, user) => {
        if (error) return next(error);

        if (!user) {
            return res.status(401).render('login', {
                error: 'Invalid credentials'
            });
        }

        req.logIn(user, (loginError) => {
            if (loginError) return next(loginError);
            res.redirect('/products');
        });
    })(req, res, next);
});

router.post('/logout', ensureAuthenticated, (req, res, next) => {
    req.logout((error) => {
        if (error) return next(error);

        req.session.destroy((sessionError) => {
            if (sessionError) return next(sessionError);
            res.redirect('/login');
        });
    });
});

module.exports = router;
