import express from 'express';
import { protect, authorize } from '../middleware/auth.middleware.js';
import {
    getBroadcasts,
    getBroadcast,
    createBroadcast,
    addResponse,
    deleteBroadcast
} from '../controllers/broadcast.controller.js';

const router = express.Router();

// Public routes
router.get('/', getBroadcasts);
router.get('/:id', getBroadcast);

// Protected routes
router.post('/', protect, createBroadcast);
router.post('/:id/responses', protect, authorize('advisor', 'admin'), addResponse);
router.delete('/:id', protect, deleteBroadcast);

export default router;
