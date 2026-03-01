import express from 'express';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { getSiteSettings, updateSiteSetting } from '../controllers/siteSetting.controller.js';

const router = express.Router();

// Public routes
router.get('/', getSiteSettings);
router.get('/:key', getSiteSettings);

// Admin routes
router.put('/:key', protect, authorize('admin'), updateSiteSetting);

export default router;
