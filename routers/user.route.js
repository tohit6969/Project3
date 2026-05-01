const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { signup, login, logout, updateProfile, updateSettings } = require('../controllers/user.controller');
const { authUser } = require('../middleware/auth.middleware');
const sanitizeHtml = require('sanitize-html');

router.get('/signup', (req, res) => {
    res.render('signup', { user: null });
});

router.post('/signup', [
    check('fullname').notEmpty().withMessage('Full name is required').trim().escape(),
    check('email').isEmail().withMessage('Invalid email').normalizeEmail(),
    check('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
], signup);

router.get('/login', (req, res) => {
    res.render('login', { user: null });
});

router.post('/login', [
    check('email').isEmail().withMessage('Invalid email').normalizeEmail(),
    check('password').notEmpty().withMessage('Password is required')
], login);

router.get('/logout', authUser, logout);

router.get('/profilepage', authUser, (req, res) => {
    res.render('profilepage', { user: req.user });
});

router.post('/profilepage', authUser, [
    check('fullname').notEmpty().withMessage('Full name is required').trim().escape(),
    check('email').isEmail().withMessage('Invalid email').normalizeEmail(),
    check('password').optional().isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
], updateProfile);

router.get('/settings', authUser, (req, res) => {
    res.render('settings', { user: req.user });
});

router.post('/settings', authUser, [
    check('darkMode').isIn(['enable', 'disable']).withMessage('Invalid dark mode setting'),
    check('emailNotifications').isIn(['enable', 'disable']).withMessage('Invalid notification setting')
], updateSettings);

module.exports = router;