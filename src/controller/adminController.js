import bcrypt from 'bcryptjs';
import { prisma } from '../db/db.js';

export const getAdminStats = async (_req, res) => {
  try {
    const [students, teachers, departments, semesters, courses, assignments, submissions] = await Promise.all([
      prisma.user.count({ where: { role: 'student' } }),
      prisma.user.count({ where: { role: 'teacher' } }),
      prisma.department.count(),
      prisma.semester.count(),
      prisma.course.count(),
      prisma.assignment.count(),
      prisma.assignmentSubmission.count(),
    ]);

    res.json({
      users: { students, teachers },
      departments,
      semesters,
      courses,
      assignments,
      submissions,
    });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const listUsersByRole = async (req, res) => {
  try {
    const role = req.query.role;
    if (!role || !['student', 'teacher', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    const users = await prisma.user.findMany({
      where: { role },
      select: { id: true, name: true, email: true, role: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const listSemesters = async (_req, res) => {
  try {
    const items = await prisma.semester.findMany({
      select: { id: true, name: true, year: true, departmentId: true },
      orderBy: [{ year: 'asc' }, { name: 'asc' }],
    });
    res.json(items);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const listAllAssignments = async (_req, res) => {
  try {
    const items = await prisma.assignment.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        dueDate: true,
        teacher: { select: { id: true, name: true, email: true } },
        course: { select: { id: true, name: true, code: true } },
        _count: { select: { submissions: true } },
      },
    });
    res.json(items);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const listAllSubmissions = async (_req, res) => {
  try {
    const items = await prisma.assignmentSubmission.findMany({
      orderBy: { submittedAt: 'desc' },
      select: {
        id: true,
        submittedAt: true,
        fileUrl: true,
        grade: true,
        note: true,
        student: { select: { id: true, name: true, email: true } },
        assignment: { select: { id: true, title: true } },
      },
    });
    res.json(items);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};
export const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body ?? {};

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!['teacher', 'student', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email: String(email).trim(),
        passwordHash,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      }
    });

    res.status(201).json(created);
  } catch (e) {
    console.error('Admin createUser error:', e);
    res.status(500).json({ message: 'Server error' });
  }
};
