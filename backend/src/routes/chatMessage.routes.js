import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { uploadSingle } from '../middleware/upload.middleware.js';
import {
    getChatMessages,
    sendChatMessage,
    markMessagesAsRead
} from '../controllers/chatMessage.controller.js';

const router = express.Router();

router.get('/booking/:bookingId', protect, getChatMessages);
router.post('/', protect, uploadSingle('image'), sendChatMessage);
router.put('/booking/:bookingId/read', protect, markMessagesAsRead);

export default router;

