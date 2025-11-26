import { Router } from 'express';
import { listCourses } from '../controller/coursesPublicController.js';

const router = Router();

// Public list of courses with optional filters
// GET /api/courses?departmentId=&semesterId=&q=
router.get('/', listCourses);

export default router;
