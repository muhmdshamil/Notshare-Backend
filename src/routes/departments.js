import { Router } from 'express';
import { listDepartments, createDepartment, listSemestersByDept, createSemesterInDept } from '../controller/departmentsController.js';
import { requireAuth, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', listDepartments);

router.post('/', requireAuth, authorizeRoles('teacher'), createDepartment);

router.get('/:id/semesters', listSemestersByDept);

router.post('/:id/semesters', requireAuth, authorizeRoles('teacher'), createSemesterInDept);

export default router;
