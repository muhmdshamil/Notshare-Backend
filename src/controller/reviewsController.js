import { prisma } from '../db/db.js';

export const listReviews = async (req, res) => {
  try {
    const userId = Number(req.user?.id);
    const role = req.user?.role;

    const where = {};
    if (role === 'student') {
      where.userId = userId;
    } else if (role === 'teacher') {
      where.teacherId = userId;
    }

    const items = await prisma.feedback.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        teacher: { select: { id: true, name: true } },
      },
    });
    res.json(items);
  } catch (e) {
    console.error('listReviews error:', e);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createReview = async (req, res) => {
  try {
    const userId = Number(req.user?.id);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { title, content, rating, teacherId } = req.body ?? {};
    if (!title || !content || !rating) {
      return res.status(400).json({ message: 'title, content, rating are required' });
    }

    const created = await prisma.feedback.create({
      data: {
        title: String(title).trim(),
        content: String(content).trim(),
        rating: Number(rating),
        userId,
        teacherId: teacherId ? Number(teacherId) : null,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        teacher: { select: { id: true, name: true } },
      },
    });

    res.status(201).json(created);
  } catch (e) {
    console.error('createReview error:', e);
    res.status(500).json({ message: 'Server error' });
  }
};
