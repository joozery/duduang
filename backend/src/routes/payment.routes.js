
import express from 'express';
import { createPayment, handleWebhook, getPaymentHistory, verifyPayment, getAllPayments } from '../controllers/payment.controller.js';
import { protect, authorize, checkPermission } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/create', protect, createPayment);
router.post('/webhook', handleWebhook);
router.post('/verify', protect, verifyPayment);
router.get('/history', protect, getPaymentHistory);
router.get('/', protect, authorize('admin'), checkPermission('payments', 'view'), getAllPayments);

export default router;
