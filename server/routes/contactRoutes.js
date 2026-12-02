import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  submitMessage,
  getMessages,
  updateMessageStatus,
  deleteMessage,
} from '../controllers/contactController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const contactSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      'Too many inquiries sent from this IP. Please try again in a few minutes.',
  },
});

const router = express.Router();

router
  .route('/')
  .post(contactSubmitLimiter, submitMessage)
  .get(protect, admin, getMessages);

router
  .route('/:id')
  .put(protect, admin, updateMessageStatus)
  .delete(protect, admin, deleteMessage);

export default router;
