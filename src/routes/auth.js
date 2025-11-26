import { Router } from 'express';
import { register, login, me, updateMe } from '../controller/authController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);

// profile
router.get('/me', requireAuth, me);
router.put('/me', requireAuth, updateMe);

export default router;
