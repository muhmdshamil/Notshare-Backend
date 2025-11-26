import { Router } from 'express';
import { requireAuth, authorizeRoles } from '../middleware/auth.js';
import { getAdminStats, listUsersByRole, listSemesters, listAllAssignments, listAllSubmissions } from '../controller/adminController.js';

const router = Router();

router.get('/stats', requireAuth, authorizeRoles('admin'), getAdminStats);
router.get('/users', requireAuth, authorizeRoles('admin'), listUsersByRole); // ?role=student|teacher|admin
router.get('/semesters', requireAuth, authorizeRoles('admin'), listSemesters);
router.get('/assignments', requireAuth, authorizeRoles('admin'), listAllAssignments);
router.get('/submissions', requireAuth, authorizeRoles('admin'), listAllSubmissions);

export default router;
