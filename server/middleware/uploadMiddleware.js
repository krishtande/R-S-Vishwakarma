import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '../uploads');

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, uploadDir);
    },
    filename(req, file, cb) {
        cb(
            null,
            `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`
        );
    }
});

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp|gif|avif)$/i;
const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
]);

const imageFileFilter = (req, file, cb) => {
    const extValid = ALLOWED_EXTENSIONS.test(path.extname(file.originalname || ''));
    const mimeValid = ALLOWED_MIME_TYPES.has((file.mimetype || '').toLowerCase());
    if (extValid && mimeValid) {
        return cb(null, true);
    }
    cb(new Error('Only valid image files (JPEG, PNG, WebP, GIF, AVIF) are allowed.'));
};

export const upload = multer({
    storage,
    fileFilter: imageFileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
    }
});
