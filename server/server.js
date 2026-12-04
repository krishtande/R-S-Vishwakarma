import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import testimonialRoutes from './routes/testimonialRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import galleryRoutes from './routes/galleryRoutes.js';
import transformationRoutes from './routes/transformationRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import seoRoutes from './routes/seoRoutes.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { sanitizeRequestBody } from './middleware/sanitizeMiddleware.js';

// Load env vars
dotenv.config();

// Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Connect to database
connectDB();

const app = express();

// Trust upstream reverse proxy headers (Cloudflare Tunnel / Render) for rate limiting & IPs
app.set('trust proxy', 1);

// Gzip/Brotli HTTP compression for JS, CSS, JSON, SVG, HTML, and sitemap responses
app.use(compression({ threshold: 1024 }));

// Serve static uploads with long-lived HTTP caching
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'), {
    maxAge: '30d',
    etag: true,
  })
);

// Build flexible CORS allowlist supporting comma-separated FRONTEND_URL, Render host, same-host, & local dev
const parseAllowedOrigins = () => {
  const raw = [process.env.FRONTEND_URL, process.env.RENDER_EXTERNAL_URL]
    .filter(Boolean)
    .join(',');
  return raw
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(Boolean);
};

// Security Middlewares (allow Google Identity Services popup opener & origin header)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);
app.use(
  cors((req, callback) => {
    const origin = req.headers.origin;
    if (!origin) {
      return callback(null, { origin: true, credentials: true });
    }

    const normalizedOrigin = origin.replace(/\/+$/, '');
    const host = (req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
    let sameHost = false;
    let isLocalDevOrigin = false;
    try {
      const parsed = new URL(normalizedOrigin);
      sameHost = Boolean(host && parsed.host === host);
      isLocalDevOrigin = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    } catch {
      sameHost = false;
    }

    const allowlist = parseAllowedOrigins();
    const isAllowed =
      sameHost ||
      allowlist.includes(normalizedOrigin) ||
      (process.env.NODE_ENV !== 'production' && isLocalDevOrigin);

    return callback(null, { origin: isAllowed, credentials: true });
  })
);

// Health check endpoint (for Render / UptimeRobot keep-alive pings)
app.get('/api/health', (req, res) => {
    res.status(200).json({ success: true, status: 'ok', uptime: Math.round(process.uptime()) });
});

// Rate Limiting
const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 mins
    max: 200 // 200 requests per 10 mins
});
app.use('/api', limiter);

// Body parser & request sanitization
app.use(express.json({ limit: '2mb' }));
app.use(sanitizeRequestBody);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/messages', contactRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/quotes', contactRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/transformations', transformationRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/blogs', blogRoutes);

// Dynamic robots.txt and sitemap.xml (served before static frontend)
app.use('/', seoRoutes);

// Serve frontend in production or if build exists
const clientDistPath = path.resolve(__dirname, '../client/dist');
const hasBuiltFrontend = fs.existsSync(path.join(clientDistPath, 'index.html'));

if (process.env.NODE_ENV === 'production' || hasBuiltFrontend) {
    app.use(
        express.static(clientDistPath, {
            maxAge: '7d',
            etag: true,
            setHeaders: (res, filePath) => {
                const normalized = filePath.replace(/\\/g, '/');
                if (normalized.endsWith('/index.html')) {
                    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
                } else if (normalized.includes('/assets/')) {
                    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
                }
            },
        })
    );

    // Express 5 compatible SPA wildcard handler
    app.use((req, res, next) => {
        if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
            res.setHeader('Cache-Control', 'no-cache, must-revalidate');
            return res.sendFile(path.join(clientDistPath, 'index.html'));
        }
        next();
    });
} else {
    // Basic Route for development
    app.get('/', (req, res) => {
        res.send('RS Vishwakarma API is running in Development mode...');
    });
}

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Server Error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
