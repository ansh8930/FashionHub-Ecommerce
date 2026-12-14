const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');

const wrap = (handler) => (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
};

function ensureAuthenticated(req, res, next) {
    if (!req.isAuthenticated()) {
        return res.redirect('/login');
    }
    next();
}

function ensureAdmin(req, res, next) {
    if (!req.isAuthenticated()) {
        return res.redirect('/login');
    }
    if (req.user.role !== 'admin') {
        return res.status(403).send('Forbidden');
    }
    next();
}

const positiveInt = (value) =>
    Number.isSafeInteger(Number(value)) && Number(value) > 0;

const money = (value) =>
    typeof value !== 'object' && value !== '' &&
    Number.isFinite(Number(value)) && Number(value) >= 0;

const validId = (id) => mongoose.isValidObjectId(id);

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false
});

module.exports = { wrap, ensureAuthenticated, ensureAdmin, positiveInt, money, validId, loginLimiter };
