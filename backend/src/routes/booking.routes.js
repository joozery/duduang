import express from 'express';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Placeholder routes
router.get('/', protect, async (req, res) => {
    res.json({ success: true, message: 'Get all bookings' });
});

router.post('/', protect, async (req, res) => {
    res.json({ success: true, message: 'Create booking' });
});

router.get('/:id', protect, async (req, res) => {
    res.json({ success: true, message: 'Get booking by ID' });
});

router.put('/:id', protect, async (req, res) => {
    res.json({ success: true, message: 'Update booking' });
});

export default router;
