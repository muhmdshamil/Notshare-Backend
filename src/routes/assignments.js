import { Router } from 'express';
import { requireAuth, authorizeRoles } from '../middleware/auth.js';
import { listStudentAssignments, submitAssignment } from '../controller/assignmentsController.js';

const router = Router();

// Student: list assignments relevant to student's dept/sem
router.get('/', requireAuth, authorizeRoles('student'), listStudentAssignments);

// Student: submit assignment
router.post('/:id/submissions', requireAuth, authorizeRoles('student'), submitAssignment);

export default router;
