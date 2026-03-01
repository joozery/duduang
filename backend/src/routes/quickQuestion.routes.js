import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import {
    createQuickQuestions,
    getQuickQuestionsByBooking,
    getPendingQuickQuestions,
    getUserQuickQuestions,
    answerQuestion,
    closeQuickQuestion,
    confirmClosure,
    cancelQuickQuestion
} from '../controllers/quickQuestion.controller.js';

const router = express.Router();

router.post('/', protect, createQuickQuestions);
router.get('/pending', protect, getPendingQuickQuestions);
router.get('/user', protect, getUserQuickQuestions);
router.get('/booking/:bookingId', protect, getQuickQuestionsByBooking);
router.put('/:id/answer', protect, answerQuestion);
router.put('/:id/close', protect, closeQuickQuestion);
router.put('/:id/confirm-closure', protect, confirmClosure);
router.put('/:id/cancel', protect, cancelQuickQuestion);

export default router;

