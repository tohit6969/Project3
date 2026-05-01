const userModel = require('../models/user.model');
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

module.exports.signup = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).render('signup', { errors: errors.array(), user: null });
    }

    const { fullname, email, password } = req.body;

    try {
        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.status(400).render('signup', { errors: [{ msg: 'Email already exists' }], user: null });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await userModel.create({
            fullname,
            email,
            password: hashedPassword,
            darkMode: 'disable',
            emailNotifications: 'enable'
        });

        const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.cookie('token', token, { httpOnly: true });
        res.redirect('/login');
    } catch (error) {
        next(error);
    }
};

module.exports.login = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).render('login', { errors: errors.array(), user: null });
    }

    const { email, password } = req.body;

    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(400).render('login', { errors: [{ msg: 'Invalid email or password' }], user: null });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).render('login', { errors: [{ msg: 'Invalid email or password' }], user: null });
        }

        const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.cookie('token', token, { httpOnly: true });
        res.redirect('/');
    } catch (error) {
        next(error);
    }
};

module.exports.logout = (req, res) => {
    res.clearCookie('token');
    res.render('logout', { user: null });
};

module.exports.updateProfile = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).render('profilepage', { errors: errors.array(), user: req.user });
    }

    const { fullname, email, password } = req.body;

    try {
        const user = await userModel.findById(req.user._id);
        user.fullname = fullname;
        user.email = email;
        if (password) {
            user.password = await bcrypt.hash(password, 10);
        }
        await user.save();
        res.redirect('/profilepage');
    } catch (error) {
        next(error);
    }
};

module.exports.updateSettings = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).render('settings', { errors: errors.array(), user: req.user });
    }

    const { darkMode, emailNotifications } = req.body;

    try {
        const user = await userModel.findById(req.user._id);
        user.darkMode = darkMode;
        user.emailNotifications = emailNotifications;
        await user.save();
        res.redirect('/settings');
    } catch (error) {
        next(error);
    }
};