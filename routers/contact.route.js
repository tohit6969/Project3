const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { submitContact } = require('../controllers/contact.controller');
const { authUser } = require('../middleware/auth.middleware');
const sanitizeHtml = require('sanitize-html');

router.get('/contactus', authUser, (req, res) => {
    res.render('contactus', { user: req.user });
});

router.post('/contactus', authUser, [
    check('name').notEmpty().withMessage('Name is required').trim().escape(),
    check('email').isEmail().withMessage('Invalid email').normalizeEmail(),
    check('message').notEmpty().withMessage('Message is required').customSanitizer(value => sanitizeHtml(value))
], submitContact);

module.exports = router;