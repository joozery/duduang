import express from 'express';
import { protect, authorize } from '../middleware/auth.middleware.js';
import {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
} from '../controllers/user.controller.js';

const router = express.Router();

// Get all users (with optional role filter)
router.get('/', protect, authorize('admin'), getAllUsers);

// Get user by ID
router.get('/:id', protect, getUserById);

// Update user
router.put('/:id', protect, updateUser);

// Delete user
router.delete('/:id', protect, authorize('admin'), deleteUser);

export default router;
