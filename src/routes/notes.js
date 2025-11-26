import { Router } from 'express';
import { listNotes, createNote, deleteNote } from '../controller/notesController.js';
import { requireAuth, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', listNotes);
router.post('/', requireAuth, authorizeRoles('teacher'), createNote);
router.delete('/:id', requireAuth, authorizeRoles('teacher'), deleteNote);

export default router;
