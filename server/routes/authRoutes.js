import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  getAuthConfig,
  authUser,
  googleAuthLogin,
  forgotPassword,
  verifyResetCode,
  resetPassword,
  changePassword,
  getAdminAccounts,
  addAdminAccount,
  patchAdminAccount,
  removeAdminAccount,
  logoutAdmin,
  setupAdmin,
  verifyAdmin,
} from '../controllers/authController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many failed login attempts. Please wait 15 minutes before trying again.',
  },
});

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many password recovery attempts. Please wait 15 minutes before trying again.',
  },
});

const router = express.Router();

// Public auth endpoints
router.get('/config', getAuthConfig);
router.post('/login', loginLimiter, authUser);
router.post('/google', loginLimiter, googleAuthLogin);
router.post('/forgot-password', forgotPasswordLimiter, forgotPassword);
router.post('/verify-reset-code', forgotPasswordLimiter, verifyResetCode);
router.post('/reset-password', forgotPasswordLimiter, resetPassword);
router.post('/logout', logoutAdmin);
router.post('/setup', setupAdmin);

// Protected admin auth & access management endpoints
router.get('/verify', protect, admin, verifyAdmin);
router.post('/change-password', protect, admin, changePassword);
router.get('/admins', protect, admin, getAdminAccounts);
router.post('/admins', protect, admin, addAdminAccount);
router.patch('/admins/:id', protect, admin, patchAdminAccount);
router.delete('/admins/:id', protect, admin, removeAdminAccount);

export default router;
