import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  authUser,
  logoutAdmin,
  setupAdmin,
  verifyAdmin,
} from '../controllers/authController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many failed login attempts. Please wait 15 minutes before trying again.',
  },
});

const router = express.Router();

router.post('/login', loginLimiter, authUser);
router.post('/logout', logoutAdmin);
router.post('/setup', setupAdmin);
router.get('/verify', protect, admin, verifyAdmin);

export default router;
