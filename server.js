const express = require('express');
const http = require('http');
const path = require('path');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');
const sharp = require('sharp');
const rateLimit = require('express-rate-limit');
const connectToDB = require('./data/data');
const userRoutes = require('./routers/user.route');
const itemRoutes = require('./routers/item.route');
const contactRoutes = require('./routers/contact.route');
const exceptionMiddleware = require('./middleware/exception');

dotenv.config();

const app = express();
const server = http.createServer(app);
const port = process.env.PORT || 3000;

// Connect to MongoDB
connectToDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use(limiter);

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Multer Storage
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only images are allowed'), false);
        }
    }
});

// Image Compression Middleware
const compressImages = async (req, res, next) => {
    if (!req.files) return next();

    req.compressedFiles = [];
    for (const file of req.files) {
        const filename = `${Date.now()}-${file.originalname}`;
        const outputPath = path.join(__dirname, 'public/uploads', filename);
        await sharp(file.buffer)
            .resize({ width: 800 })
            .jpeg({ quality: 80 })
            .toFile(outputPath);
        req.compressedFiles.push(`/uploads/${filename}`);
    }
    next();
};

// Routes
app.use(userRoutes);
app.use(itemRoutes);
app.use(contactRoutes);

// API Routes with Multer
app.post('/report', authUser, upload.array('images', 5), compressImages, [
    check('type').isIn(['lost', 'found']).withMessage('Invalid type'),
    check('title').notEmpty().withMessage('Title is required').trim().escape(),
    check('description').notEmpty().withMessage('Description is required').customSanitizer(value => sanitizeHtml(value)),
    check('location').notEmpty().withMessage('Location is required').trim().escape(),
    check('date').isISO8601().withMessage('Invalid date').toDate(),
    check('category').isIn(['electronics', 'clothing', 'jewelry', 'others']).withMessage('Invalid category')
], reportItem);

app.post('/edit-item/:id', authUser, upload.array('images', 5), compressImages, [
    check('type').isIn(['lost', 'found']).withMessage('Invalid type'),
    check('title').notEmpty().withMessage('Title is required').trim().escape(),
    check('description').notEmpty().withMessage('Description is required').customSanitizer(value => sanitizeHtml(value)),
    check('location').notEmpty().withMessage('Location is required').trim().escape(),
    check('date').isISO8601().withMessage('Invalid date').toDate(),
    check('category').isIn(['electronics', 'cl