import express from 'express';
import { uploadSingle, uploadArray, uploadMultiple } from '../middleware/upload.middleware.js';
import {
    uploadImage,
    uploadMultipleImages,
    uploadAdvisorDocuments
} from '../controllers/upload.controller.js';

const router = express.Router();

// Single image upload
router.post('/image', uploadSingle('image'), uploadImage);

// Multiple images upload
router.post('/images', uploadArray('images', 10), uploadMultipleImages);

// Advisor documents upload (profile, idCard, certificate)
router.post('/advisor-documents', uploadMultiple([
    { name: 'profileImage', maxCount: 1 },
    { name: 'idCard', maxCount: 1 },
    { name: 'certificate', maxCount: 1 }
]), uploadAdvisorDocuments);

export default router;
