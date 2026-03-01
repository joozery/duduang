import express from 'express';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { getReportSummary, getRecentTransactions } from '../controllers/report.controller.js';

const router = express.Router();

// All routes are protected and admin only
router.use(protect);
router.use(authorize('admin'));

router.get('/summary', getReportSummary);
router.get('/transactions', getRecentTransactions);

export default router;
