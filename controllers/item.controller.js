const itemModel = require('../models/item.model');
const { validationResult } = require('express-validator');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

module.exports.reportItem = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { type, title, description, location, date, category } = req.body;
    const images = req.compressedFiles || [];

    try {
        const item = await itemModel.create({
            type,
            title,
            description,
            location,
            date,
            category,
            images,
            user: req.user._id
        });

        if (req.user.emailNotifications === 'enable') {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: req.user.email,
                subject: `Item Reported: ${title}`,
                html: `
                    <h2>Item Reported</h2>
                    <p>You have successfully reported a ${type} item: <strong>${title}</strong>.</p>
                    <p><strong>Description:</strong> ${description}</p>
                    <p><strong>Location:</strong> ${location}</p>
                    <p><strong>Category:</strong> ${category}</p>
                    <p>View details at <a href="http://localhost:3000/items/${item._id}">here</a>.</p>
                `
            });
        }

        res.status(201).json({ item });
    } catch (error) {
        next(error);
    }
};

module.exports.editItem = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { type, title, description, location, date, category } = req.body;
    const images = req.compressedFiles || [];

    try {
        const item = await itemModel.findById(req.params.id);
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }
        if (req.user._id.toString() !== item.user.toString()) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        item.type = type;
        item.title = title;
        item.description = description;
        item.location = location;
        item.date = date;
        item.category = category;
        if (images.length > 0) {
            item.images = images;
        }
        await item.save();

        if (req.user.emailNotifications === 'enable') {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: req.user.email,
                subject: `Item Updated: ${title}`,
                html: `
                    <h2>Item Updated</h2>
                    <p>You have successfully updated a ${type} item: <strong>${title}</strong>.</p>
                    <p><strong>Description:</strong> ${description}</p>
                    <p><strong>Location:</strong> ${location}</p>
                    <p><strong>Category:</strong> ${category}</p>
                    <p>View details at <a href="http://localhost:3000/items/${item._id}">here</a>.</p>
                `
            });
        }

        res.status(200).json({ item });
    } catch (error) {
        next(error);
    }
};

module.exports.searchItems = async (req, res, next) => {
    const { type, keyword, location, category, page = 1, limit = 10 } = req.query;

    try {
        const query = {};
        if (type) query.type = type;
        if (location) query.location = { $regex: location, $options: 'i' };
        if (category) query.category = category;
        if (keyword) {
            query.$or = [
                { title: { $regex: keyword, $options: 'i' } },
                { description: { $regex: keyword, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;
        const items = await itemModel.find(query)
            .populate('user', 'fullname email')
            .skip(skip)
            .limit(parseInt(limit));
        const total = await itemModel.countDocuments(query);

        res.status(200).json({
            items,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports.getItemDetails = async (req, res, next) => {
    try {
        const item = await itemModel.findById(req.params.id).populate('user', 'fullname email');
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }
        res.status(200).json({ item });
    } catch (error) {
        next(error);
    }
};