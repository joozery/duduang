import express from 'express';
import {
    requestWithdrawal,
    getMyWithdrawals,
    getAllWithdrawals,
    approveWithdrawal,
    rejectWithdrawal
} from '../controllers/withdrawal.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// Advisor routes
router.post('/', protect, authorize('advisor'), requestWithdrawal);
router.get('/my', protect, authorize('advisor'), getMyWithdrawals);

// Admin routes
router.get('/', protect, authorize('admin'), getAllWithdrawals);
router.put('/:id/approve', protect, authorize('admin'), approveWithdrawal);
router.put('/:id/reject', protect, authorize('admin'), rejectWithdrawal);

export default router;
