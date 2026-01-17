import { Router } from 'express';
import { requireAuth, authorizeRoles } from '../middleware/auth.js';
import { getAdminStats, listUsersByRole, listSemesters, listAllAssignments, listAllSubmissions, createUser } from '../controller/adminController.js';

const router = Router();

router.get('/stats', requireAuth, authorizeRoles('admin'), getAdminStats);
router.get('/users', requireAuth, authorizeRoles('admin'), listUsersByRole); // ?role=student|teacher|admin
router.get('/semesters', requireAuth, authorizeRoles('admin'), listSemesters);
router.get('/assignments', requireAuth, authorizeRoles('admin'), listAllAssignments);
router.get('/submissions', requireAuth, authorizeRoles('admin'), listAllSubmissions);

router.post('/users', requireAuth, authorizeRoles('admin'), createUser);

export default router;
