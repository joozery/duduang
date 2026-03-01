import express from 'express';
import {
    getActiveBanners,
    getAllBanners,
    createBanner,
    updateBanner,
    deleteBanner,
    reorderBanners
} from '../controllers/banner.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { uploadSingle } from '../middleware/upload.middleware.js';

const router = express.Router();

// Public routes
router.get('/', getActiveBanners);

// Admin routes
router.get('/admin', protect, authorize('admin'), getAllBanners);
router.post('/', protect, authorize('admin'), uploadSingle('image'), createBanner);
router.put('/reorder', protect, authorize('admin'), reorderBanners);
router.put('/:id', protect, authorize('admin'), uploadSingle('image'), updateBanner);
router.delete('/:id', protect, authorize('admin'), deleteBanner);

export default router;
