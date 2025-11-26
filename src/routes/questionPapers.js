import { Router } from 'express';
import { listQuestionPapers } from '../controller/questionPapersController.js';

const router = Router();

// Public listing for students
router.get('/', listQuestionPapers);

export default router;


