import express from 'express';
import { createReview, deleteReview, getReviews, updateReview } from '../controllers/reviewController.js';
import { optionalProtect, protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', optionalProtect, getReviews);
router.post('/', protect, createReview);
router.put('/:id', protect, authorize('admin'), updateReview);
router.delete('/:id', protect, authorize('admin'), deleteReview);

export default router;
