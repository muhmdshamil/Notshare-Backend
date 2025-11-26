import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Get all students for the logged-in teacher
// @route   GET /api/teacher/students
// @access  Private (Teacher only)
export const getMyStudents = async (req, res) => {
  try {
    // Simplified: return all students (course/enrollment models not yet available)
    const allStudents = await prisma.user.findMany({
      where: { role: 'student' },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' }
    });
    const shaped = allStudents.map(s => ({
      id: s.id,
      name: s.name,
      email: s.email,
      role: s.role,
      enrolledAt: s.createdAt,
      course: { id: null, name: 'N/A', code: '-' }
    }));
    res.json(shaped);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get dashboard stats for the logged-in teacher
// @route   GET /api/teacher/stats
// @access  Private (Teacher only)
export const getTeacherStats = async (req, res) => {
  try {
    const teacherId = req.user.id;

    const [
      totalStudents,
      myNotes,
      myQuestionPapers,
      myPracticeVideos,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'student' } }),
      prisma.note.count({ where: { teacherId } }),
      prisma.questionPaper.count({ where: { teacherId } }),
      prisma.practiceVideo.count({ where: { teacherId } }),
    ]);

    return res.json({
      totalStudents,
      myNotes,
      myQuestionPapers,
      myPracticeVideos,
    });
  } catch (error) {
    console.error('Error fetching teacher stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
