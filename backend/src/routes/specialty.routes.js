import express from 'express';
import { getSpecialties, createSpecialty, updateSpecialty, deleteSpecialty } from '../controllers/specialty.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', getSpecialties);
router.post('/', protect, authorize('admin'), createSpecialty);
router.put('/:id', protect, authorize('admin'), updateSpecialty);
router.delete('/:id', protect, authorize('admin'), deleteSpecialty);

export default router;
