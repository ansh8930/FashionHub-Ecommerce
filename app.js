require('dotenv').config();

const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const helmet = require('helmet');
const csrf = require('csurf');

const User = require('./models/User');
const app = express();

// 1. Express configuration
app.set('view engine', 'ejs');
app.use(express.static('public'));

if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

// CSP is disabled in this learning project. Configure a strict CSP for production.
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

if (!process.env.SESSION_SECRET || !process.env.MONGO_URI) {
    throw new Error('Set SESSION_SECRET and MONGO_URI');
}

// 2. Sessions and Passport authentication
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    ...(process.env.NODE_ENV === 'test' ? {} : {
        store: MongoStore.create({ mongoUrl: process.env.MONGO_URI })
    }),
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000
    }
}));

passport.use(new LocalStrategy(
    { usernameField: 'email' },
    async (email, password, done) => {
        try {
            if (typeof email !== 'string' || typeof password !== 'string') {
                return done(null, false);
            }

            const user = await User.findOne({
                email: email.toLowerCase().trim()
            });

            if (!user || !(await bcrypt.compare(password, user.password))) {
                return done(null, false);
            }

            return done(null, user);
        } catch (error) {
            return done(error);
        }
    }
));

passport.serializeUser((user, done) => done(null, user.id));

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (error) {
        done(error);
    }
});

app.use(passport.initialize());
app.use(passport.session());

// 3. CSRF and common middleware
app.use(csrf());

app.use((req, res, next) => {
    res.locals.user = req.user || null;
    res.locals.csrfToken = req.csrfToken();
    next();
});

// 4. Health and home routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK' });
});

app.get('/', (req, res) => {
    res.redirect('/products');
});

app.use(require('./routes/auth'));
app.use(require('./routes/shop'));
app.use(require('./routes/admin'));
app.use(require('./routes/payment'));

// 11. Not-found and centralized error handling
app.use((req, res) => {
    res.status(404).send('Page not found');
});

app.use((err, req, res, next) => {
    if (err.code === 'EBADCSRFTOKEN') {
        return res.status(403).send('Invalid CSRF token');
    }

    if (err.name === 'CastError' || err.name === 'ValidationError') {
        return res.status(400).send('Invalid input');
    }

    console.error(err);
    res.status(500).send('Something went wrong');
});

// Export the Express app for Supertest; server.js starts the server.
module.exports = app;
