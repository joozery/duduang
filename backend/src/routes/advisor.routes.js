import express from 'express';
import Advisor from '../models/Advisor.model.js';

const router = express.Router();

// @desc    Get all advisors
// @route   GET /api/advisors
// @access  Public
router.get('/', async (req, res) => {
    try {
        const advisors = await Advisor.find().populate('user', 'name email avatar');
        res.json({
            success: true,
            count: advisors.length,
            data: advisors
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @desc    Get single advisor
// @route   GET /api/advisors/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const advisor = await Advisor.findById(req.params.id).populate('user', 'name email avatar phone');

        if (!advisor) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบหมอดู'
            });
        }

        res.json({
            success: true,
            data: advisor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
