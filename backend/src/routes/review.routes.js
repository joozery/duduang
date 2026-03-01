import express from 'express';
import { protect, admin } from '../middleware/auth.middleware.js';
import { getReviews, createReview, checkCanReview, getAllReviews, deleteReview } from '../controllers/review.controller.js';

const router = express.Router();

// Get reviews for an advisor (public)
router.get('/', (req, res, next) => {
    // Check if it's admin asking for all reviews (hacky way if we want to reuse '/')
    // But better use specific route for admin
    if (!req.query.advisorId && req.user && req.user.role === 'admin') {
        return getAllReviews(req, res, next);
    }
    return getReviews(req, res, next);
});

// Admin routes
router.get('/all', protect, admin, getAllReviews);
router.delete('/:id', protect, admin, deleteReview);

// Check if user can review (private)
router.get('/check', protect, checkCanReview);

// Create a review (private, user only)
router.post('/', protect, createReview);

export default router;
