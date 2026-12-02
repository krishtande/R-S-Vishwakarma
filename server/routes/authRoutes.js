import express from 'express';
import { authUser, setupAdmin, verifyAdmin } from '../controllers/authController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', authUser);
router.post('/setup', setupAdmin); // Temporary route for setting up initial admin
router.get('/verify', protect, admin, verifyAdmin);

export default router;
