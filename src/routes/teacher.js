import { Router } from 'express';
import { getMyStudents, getTeacherStats, listAllTeachers } from '../controller/teacherController.js';
import { listQuestionPapers, createQuestionPaper, deleteQuestionPaper } from '../controller/questionPapersController.js';
import { listTeacherCourses, createCourse, getCourseById } from '../controller/coursesController.js';
import { listTeacherAssignments, createAssignment, listAssignmentSubmissionsForTeacher } from '../controller/assignmentsController.js';
import {
  getPracticeVideos,
  createPracticeVideo,
  deletePracticeVideo
} from '../controller/practiceVideosController.js';
import { requireAuth, authorizeRoles } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();

// Publicly list all teachers for students to review
router.get('/all', requireAuth, listAllTeachers);

// @route   GET /api/teacher/students
// @desc    Get all students for the logged-in teacher
// @access  Private (Teacher only)
router.get('/students', requireAuth, authorizeRoles('teacher'), getMyStudents);

// Dashboard stats
router.get('/stats', requireAuth, authorizeRoles('teacher'), getTeacherStats);

// Courses
router.get('/courses', requireAuth, authorizeRoles('teacher'), listTeacherCourses);
router.get('/courses/:id', requireAuth, authorizeRoles('teacher'), getCourseById);
router.post('/courses', requireAuth, authorizeRoles('teacher'), createCourse);

// Assignments
router.get('/assignments', requireAuth, authorizeRoles('teacher'), listTeacherAssignments);
router.post('/assignments', requireAuth, authorizeRoles('teacher'), createAssignment);
router.get('/assignments/:id/submissions', requireAuth, authorizeRoles('teacher'), listAssignmentSubmissionsForTeacher);

// file upload setup for question papers
const uploadDir = path.join(process.cwd(), 'uploads', 'question-papers');
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '';
    cb(null, unique + ext);
  },
});
const upload = multer({ storage });

// @route GET /api/teacher/question-papers
router.get('/question-papers', requireAuth, authorizeRoles('teacher'), listQuestionPapers);

// @route POST /api/teacher/question-papers
router.post('/question-papers', requireAuth, authorizeRoles('teacher'), upload.single('file'), createQuestionPaper);

// @route DELETE /api/teacher/question-papers/:id
router.delete('/question-papers/:id', requireAuth, authorizeRoles('teacher'), deleteQuestionPaper);

// Set up storage for practice videos
const videosDir = path.join(process.cwd(), 'uploads', 'videos');
fs.mkdirSync(videosDir, { recursive: true });

const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, videosDir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '.mp4';
    cb(null, 'video-' + unique + ext);
  },
});

const uploadVideo = multer({
  storage: videoStorage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});

// Practice Videos Routes
router.get('/practice-videos', requireAuth, authorizeRoles('teacher'), getPracticeVideos);
router.post(
  '/practice-videos',
  requireAuth,
  authorizeRoles('teacher'),
  createPracticeVideo
);
router.delete('/practice-videos/:id', requireAuth, authorizeRoles('teacher'), deletePracticeVideo);

export default router;
