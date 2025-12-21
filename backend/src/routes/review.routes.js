import express from 'express';

const router = express.Router();

// Placeholder routes
router.get('/', async (req, res) => {
    res.json({ success: true, message: 'Get all reviews' });
});

router.post('/', async (req, res) => {
    res.json({ success: true, message: 'Create review' });
});

export default router;
