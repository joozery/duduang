import express from 'express';
import { getRanks, createRank, updateRank, deleteRank } from '../controllers/advisorRank.controller.js';
import { protect, admin } from '../middleware/auth.middleware.js';

const router = express.Router();

router.route('/')
    .get(getRanks)  // Public - advisors need to see ranks for progression
    .post(protect, admin, createRank);

router.route('/:id')
    .put(protect, admin, updateRank)
    .delete(protect, admin, deleteRank);

export default router;
