import { Router } from 'express';
import auth from './auth.js';
import departments from './departments.js';
import notes from './notes.js';
import teacher from './teacher.js';
import students from './students.js';
import upload from './upload.js';
import questionPapers from './questionPapers.js';
import practiceVideosPublic from './practiceVideos.js';
import syllabus from './syllabus.js';
import courses from './courses.js';
import reviews from './reviews.js';
import assignments from './assignments.js';
import admin from './admin.js';

const router = Router();

router.use('/auth', auth);
router.use('/departments', departments);
router.use('/notes', notes);
router.use('/teacher', teacher);
router.use('/students', students);
router.use('/upload', upload);
router.use('/question-papers', questionPapers);
router.use('/syllabus', syllabus);
router.use('/practice-videos', practiceVideosPublic);
router.use('/courses', courses);
router.use('/reviews', reviews);
router.use('/assignments', assignments);
router.use('/admin', admin);

// TODO: add routes for questions, reviews, complaints in future iterations

export default router;
