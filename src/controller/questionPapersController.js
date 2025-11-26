import path from 'path';
import { prisma } from '../db/db.js';

export async function listQuestionPapers(req, res) {
  try {
    const { departmentId, semesterId, year, searchQuery } = req.query;
    const papers = await prisma.questionPaper.findMany({
      where: {
        departmentId: departmentId ? Number(departmentId) : undefined,
        semesterId: semesterId ? Number(semesterId) : undefined,
        year: year ? Number(year) : undefined,
        OR: searchQuery
          ? [
              { title: { contains: searchQuery, mode: 'insensitive' } },
              { description: { contains: searchQuery, mode: 'insensitive' } },
              { subject: { contains: searchQuery, mode: 'insensitive' } },
            ]
          : undefined,
      },
      include: {
        department: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(papers);
  } catch (_e) {
    res.status(500).json({ message: 'Server error' });
  }
}

export async function createQuestionPaper(req, res) {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ message: 'File is required' });

    const { title, description, subject, departmentId, semesterId, year, examType } = req.body;
    if (!title || !subject || !departmentId || !semesterId || !year || !examType) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const created = await prisma.questionPaper.create({
      data: {
        title,
        description: description || null,
        subject,
        departmentId: Number(departmentId),
        semesterId: Number(semesterId),
        year: Number(year),
        examType,
        teacherId: req.user.id,
        fileUrl: `/uploads/question-papers/${path.basename(file.path)}`,
      },
    });
    res.status(201).json(created);
  } catch (_e) {
    res.status(500).json({ message: 'Server error' });
  }
}

export async function deleteQuestionPaper(req, res) {
  try {
    const id = Number(req.params.id);
    const paper = await prisma.questionPaper.findUnique({ where: { id }, select: { teacherId: true } });
    if (!paper) return res.status(404).json({ message: 'Not found' });
    if (paper.teacherId !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
    await prisma.questionPaper.delete({ where: { id } });
    res.json({ ok: true });
  } catch (_e) {
    res.status(500).json({ message: 'Server error' });
  }
}


