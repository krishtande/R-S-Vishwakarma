import express from 'express';
import fs from 'fs';
import { upload } from '../middleware/uploadMiddleware.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import cloudinary from '../config/cloudinary.js';

const router = express.Router();

const isCloudinaryConfigured = () => Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

const persistUploadedFile = async (file) => {
    if (!isCloudinaryConfigured()) {
        return `/uploads/${file.filename}`;
    }

    try {
        const result = await cloudinary.uploader.upload(file.path, {
            folder: 'rs-vishwakarma',
            resource_type: 'image',
        });
        await fs.promises.unlink(file.path).catch(() => {});
        return result.secure_url;
    } catch (err) {
        console.warn('Cloudinary upload failed, falling back to local storage:', err.message);
        return `/uploads/${file.filename}`;
    }
};

router.post('/', protect, admin, upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No image uploaded' });
        }

        const url = await persistUploadedFile(req.file);
        res.json({ success: true, url });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Image upload failed' });
    }
});

router.post('/multiple', protect, admin, upload.array('images', 20), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ success: false, message: 'No images uploaded' });
        }

        const urls = await Promise.all(req.files.map(persistUploadedFile));
        res.json({ success: true, urls });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Multiple images upload failed' });
    }
});

router.use((err, req, res, next) => {
    if (err) {
        return res.status(400).json({ success: false, message: err.message || 'Invalid upload request' });
    }
    next();
});

export default router;
