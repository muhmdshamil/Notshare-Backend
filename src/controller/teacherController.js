import { prisma } from '../db/db.js';

// @desc    Get all teachers
// @route   GET /api/teacher/all
// @access  Private (Authenticated)
export const listAllTeachers = async (req, res) => {
  try {
    const list = await prisma.user.findMany({
      where: { role: 'teacher' },
      select: { id: true, name: true, email: true },
      orderBy: { name: 'asc' }
    });
    res.json(list);
  } catch (error) {
    console.error('Error fetching teachers:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all students for the logged-in teacher
// @route   GET /api/teacher/students
// @access  Private (Teacher only)
export const getMyStudents = async (req, res) => {
  try {
    // Show all students for now so new teachers don't see an empty list
    const allStudents = await prisma.user.findMany({
      where: { role: 'student' },
      include: {
        department: { select: { name: true } },
        semester: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    const shaped = allStudents.map(s => ({
      id: s.id,
      name: s.name,
      email: s.email,
      role: s.role,
      enrolledAt: s.createdAt,
      department: s.department?.name || 'N/A',
      semester: s.semester?.name || 'N/A',
      course: { id: null, name: s.department?.name || 'N/A', code: '-' }
    }));
    res.json(shaped);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get dashboard stats for the logged-in teacher
export const getTeacherStats = async (req, res) => {
  try {
    const teacherId = req.user.id;

    const [
      totalStudents,
      myNotes,
      myQuestionPapers,
      myPracticeVideos,
      myCourses,
      myAssignments,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'student' } }),
      prisma.note.count({ where: { teacherId } }),
      prisma.questionPaper.count({ where: { teacherId } }),
      prisma.practiceVideo.count({ where: { teacherId } }),
      prisma.course.count({ where: { teacherId } }),
      prisma.assignment.count({ where: { teacherId } }),
    ]);

    return res.json({
      totalStudents,
      myNotes,
      myQuestionPapers,
      myPracticeVideos,
      myCourses,
      myAssignments,
    });
  } catch (error) {
    console.error('Error fetching teacher stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
