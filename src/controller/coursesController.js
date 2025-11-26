import { prisma } from '../db/db.js';

export const listTeacherCourses = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const courses = await prisma.course.findMany({
      where: { teacherId },
      orderBy: { createdAt: 'desc' },
      include: {
        department: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true } },
      },
    });
    res.json(courses);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const createCourse = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const { name, code, departmentId, semesterId, videoUrl } = req.body ?? {};

    if (!name || !code || !departmentId || !semesterId) {
      return res.status(400).json({ message: 'name, code, departmentId, semesterId are required' });
    }

    if (videoUrl) {
      try {
        const u = new URL(videoUrl);
        const host = u.hostname.toLowerCase();
        const isYouTube = host.endsWith('youtube.com') || host.endsWith('youtu.be');
        if (!isYouTube) {
          return res.status(400).json({ message: 'Invalid YouTube URL' });
        }
      } catch (_e) {
        return res.status(400).json({ message: 'Invalid YouTube URL' });
      }
    }

    const created = await prisma.course.create({
      data: {
        name,
        code,
        departmentId: Number(departmentId),
        semesterId: Number(semesterId),
        teacherId,
        ...(videoUrl ? { videoUrl } : {}),
      },
      include: {
        department: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true } },
      },
    });

    res.status(201).json(created);
  } catch (e) {
    if (e?.code === 'P2002') {
      return res.status(409).json({ message: 'Course code already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const id = Number(req.params.id);
    if (!id || Number.isNaN(id)) return res.status(400).json({ message: 'Invalid id' });
    const course = await prisma.course.findFirst({
      where: { id, teacherId },
      include: {
        department: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true } },
      },
    });
    if (!course) return res.status(404).json({ message: 'Not found' });
    res.json(course);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};
