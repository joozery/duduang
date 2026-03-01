import express from 'express';
import { register, login, logout, getMe, googleLogin, forgotPassword, resetPassword } from '../controllers/auth.controller.js';
import { getLineAuthUrl, lineCallback } from '../controllers/line.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

// Password reset routes
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:resetToken', resetPassword);

// LINE Login routes
router.get('/line/url', getLineAuthUrl);
router.post('/line/callback', lineCallback);

export default router;
