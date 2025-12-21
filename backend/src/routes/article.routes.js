import express from 'express';
import { uploadSingle } from '../middleware/upload.middleware.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import {
    getArticles,
    getArticle,
    createArticle,
    updateArticle,
    deleteArticle,
    toggleLike
} from '../controllers/article.controller.js';

const router = express.Router();

// Public routes
router.get('/', getArticles);
router.get('/:id', getArticle);
router.post('/:id/like', toggleLike);

// Protected routes (admin only)
router.post('/', protect, authorize('admin'), uploadSingle('coverImage'), createArticle);
router.put('/:id', protect, authorize('admin'), uploadSingle('coverImage'), updateArticle);
router.delete('/:id', protect, authorize('admin'), deleteArticle);

export default router;
