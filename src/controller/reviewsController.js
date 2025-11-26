import { prisma } from '../db/db.js';

export const listReviews = async (req, res) => {
  try {
    const items = await prisma.feedback.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });
    res.json(items);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const createReview = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { title, content, rating } = req.body ?? {};
    if (!title || !content || !rating) {
      return res.status(400).json({ message: 'title, content, rating are required' });
    }

    const created = await prisma.feedback.create({
      data: {
        title: String(title).trim(),
        content: String(content).trim(),
        rating: Number(rating),
        userId,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    res.status(201).json(created);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};
