import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import {
    createBooking,
    getBookings,
    getBookingById,
    updateBooking
} from '../controllers/booking.controller.js';

const router = express.Router();

router.get('/', protect, getBookings);
router.post('/', protect, createBooking);
router.get('/:id', protect, getBookingById);
router.put('/:id', protect, updateBooking);

export default router;
