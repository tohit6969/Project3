const contactModel = require('../models/contact.model');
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

module.exports.submitContact = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).render('contactus', { errors: errors.array(), user: req.user });
    }

    const { name, email, message } = req.body;

    try {
        const contact = await contactModel.create({
            name,
            email,
            message,
            user: req.user._id
        });

        if (req.user.emailNotifications === 'enable') {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: email,
                subject: 'Contact Form Submission',
                html: `
                    <h2>Thank You for Contacting Us</h2>
                    <p><strong>Name:</strong> ${name}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    <p><strong>Message:</strong> ${message}</p>
                    <p>We will respond to your inquiry soon.</p>
                `
            });
        }

        res.status(201).render('contactus', { message: 'Message sent successfully', user: req.user });
    } catch (error) {
        next(error);
    }
};