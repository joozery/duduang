import express from 'express';
import {
    getPublicPackages,
    getAllPackages,
    createPackage,
    updatePackage,
    deletePackage
} from '../controllers/creditPackage.controller.js';
import { protect, admin } from '../middleware/auth.middleware.js';

const router = express.Router();

// Public route to view packages
router.get('/', getPublicPackages);

// Admin routes
router.get('/admin/all', protect, admin, getAllPackages);
router.post('/', protect, admin, createPackage);
router.put('/:id', protect, admin, updatePackage);
router.delete('/:id', protect, admin, deletePackage);

export default router;
