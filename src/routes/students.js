import { Router } from 'express';
import {
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  getStudentStats
} from '../controller/studentController.js';
import { requireAuth, authorizeRoles } from '../middleware/auth.js';

const router = Router();

// @route   GET /api/students/stats
// @desc    Get dashboard stats for logged in student
// @access  Private (Student)
router.get('/stats', requireAuth, authorizeRoles('student'), getStudentStats);

// @route   GET /api/students
// @desc    Get all students
// @access  Private (Admin only)
router.get('/', requireAuth, authorizeRoles('admin'), getAllStudents);

// @route   GET /api/students/:id
// @desc    Get student by ID
// @access  Private (Admin/Owner)
router.get('/:id', requireAuth, getStudentById);

// @route   PUT /api/students/:id
// @desc    Update student
// @access  Private (Admin/Owner)
router.put('/:id', requireAuth, updateStudent);

// @route   DELETE /api/students/:id
// @desc    Delete student
// @access  Private (Admin)
router.delete('/:id', requireAuth, authorizeRoles('admin'), deleteStudent);

export default router;
