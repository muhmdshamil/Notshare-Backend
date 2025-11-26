import { Router } from 'express';
import { getPracticeVideos } from '../controller/practiceVideosController.js';

const router = Router();

// Public endpoint for listing practice videos for students
// @route GET /api/practice-videos
router.get('/', getPracticeVideos);

export default router;
