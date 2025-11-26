import { prisma } from '../db/db.js';
import { DepartmentCreateSchema, SemesterCreateSchema } from '../zod/index.js';

export async function listDepartments(_req, res) {
  try {
    const departments = await prisma.department.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } });
    res.json(departments);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
}
export async function createDepartment(req, res) {
  const p = DepartmentCreateSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.flatten() });
  try {
    const created = await prisma.department.create({ data: { name: p.data.name }, select: { id: true, name: true } });

    // Auto-create semesters 1..6 for the new department
    const currentYear = new Date().getFullYear();
    await prisma.semester.createMany({
      data: ['1','2','3','4','5','6'].map(name => ({
        name,
        year: currentYear,
        departmentId: created.id,
      })),
      skipDuplicates: true,
    });
    res.status(201).json(created);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function listSemestersByDept(req, res) {
  try {
    const semesters = await prisma.semester.findMany({
      where: { departmentId: Number(req.params.id) },
      select: { id: true, name: true, year: true },
      orderBy: [{ year: 'asc' }, { name: 'asc' }]
    });
    res.json(semesters);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
}
export async function createSemesterInDept(req, res) {
  const p = SemesterCreateSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.flatten() });
  try {
    const created = await prisma.semester.create({
      data: { name: p.data.name, year: p.data.year, departmentId: Number(req.params.id) },
      select: { id: true, name: true, year: true, departmentId: true }
    });
    res.status(201).json(created);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
}
