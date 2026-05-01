const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { reportItem, editItem, searchItems, getItemDetails, getMyReports } = require('../controllers/item.controller');
const { authUser } = require('../middleware/auth.middleware');
const sanitizeHtml = require('sanitize-html');

router.get('/report', authUser, (req, res) => {
    res.render('report', { user: req.user });
});

router.post('/report', authUser, [
    check('type').isIn(['lost', 'found']).withMessage('Invalid type'),
    check('title').notEmpty().withMessage('Title is required').trim().escape(),
    check('description').notEmpty().withMessage('Description is required').customSanitizer(value => sanitizeHtml(value)),
    check('location').notEmpty().withMessage('Location is required').trim().escape(),
    check('date').isISO8601().withMessage('Invalid date').toDate(),
    check('category').isIn(['electronics', 'clothing', 'jewelry', 'others']).withMessage('Invalid category')
], reportItem);

router.get('/edit-item/:id', authUser, async (req, res, next) => {
    try {
        const item = await require('../models/item.model').findById(req.params.id);
        if (!item) {
            return res.status(404).render('error', { message: 'Item not found', user: req.user });
        }
        if (req.user._id.toString() !== item.user.toString()) {
            return res.status(403).render('error', { message: 'Unauthorized', user: req.user });
        }
        res.render('edit-item', { item, user: req.user });
    } catch (error) {
        next(error);
    }
});

router.post('/edit-item/:id', authUser, [
    check('type').isIn(['lost', 'found']).withMessage('Invalid type'),
    check('title').notEmpty().withMessage('Title is required').trim().escape(),
    check('description').notEmpty().withMessage('Description is required').customSanitizer(value => sanitizeHtml(value)),
    check('location').notEmpty().withMessage('Location is required').trim().escape(),
    check('date').isISO8601().withMessage('Invalid date').toDate(),
    check('category').isIn(['electronics', 'clothing', 'jewelry', 'others']).withMessage('Invalid category')
], editItem);

router.get('/search', (req, res) => {
    res.render('search', { user: req.user });
});

router.get('/api/items/search', searchItems);

router.get('/items/:id', getItemDetails);

router.get('/my-reports', authUser, (req, res) => {
    res.render('my-reports', { user: req.user });
});

router.get('/api/items/my-reports', authUser, getMyReports);

module.exports = router;