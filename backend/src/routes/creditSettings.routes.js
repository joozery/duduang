import express from 'express';
import { protect, authorize } from '../middleware/auth.middleware.js';
import {
    getCreditSettings,
    updateCreditSettings,
    calculateCreditsPreview,
    getCreditSettingsHistory
} from '../controllers/creditSettings.controller.js';

const router = express.Router();

// Base protection: User must be logged in
router.use(protect);

// Public (Authenticated) Routes
router.get('/', getCreditSettings);
router.get('/calculate', calculateCreditsPreview);

// Admin Only Routes
router.get('/history', authorize('admin'), getCreditSettingsHistory);
router.put('/', authorize('admin'), updateCreditSettings);

export default router;

