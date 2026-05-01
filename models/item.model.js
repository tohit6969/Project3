const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    type: { type: String, enum: ['lost', 'found'], required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    date: { type: Date, required: true },
    category: { type: String, enum: ['electronics', 'clothing', 'jewelry', 'others'], required: true },
    images: [{ type: String }],
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    createdAt: { type: Date, default: Date.now }
});

itemSchema.index({ title: 'text', description: 'text' });
itemSchema.index({ user: 1 });

module.exports = mongoose.model('Item', itemSchema);