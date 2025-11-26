import { Router } from 'express';
import { listReviews, createReview } from '../controller/reviewsController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// List reviews (auth required)
router.get('/', requireAuth, listReviews);

// Create a review (auth required)
router.post('/', requireAuth, createReview);

export default router;
