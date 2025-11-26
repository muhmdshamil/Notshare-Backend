import { prisma } from '../db/db.js';

export const listCourses = async (req, res) => {
  try {
    const { departmentId, semesterId, q } = req.query || {};
    const where = {
      ...(departmentId ? { departmentId: Number(departmentId) } : {}),
      ...(semesterId ? { semesterId: Number(semesterId) } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: String(q), mode: 'insensitive' } },
              { code: { contains: String(q), mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const courses = await prisma.course.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        department: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true } },
        teacher: { select: { id: true, name: true } },
      },
    });

    res.json(courses);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};
