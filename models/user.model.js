const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullname: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    darkMode: { type: String, enum: ['enable', 'disable'], default: 'disable' },
    emailNotifications: { type: String, enum: ['enable', 'disable'], default: 'enable' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);