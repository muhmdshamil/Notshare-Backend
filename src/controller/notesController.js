import { prisma } from '../db/db.js';
import { NoteCreateSchema, NoteListQuerySchema } from '../zod/index.js';

export async function listNotes(req, res) {
  const qp = NoteListQuerySchema.safeParse(req.query);
  if (!qp.success) return res.status(400).json({ error: qp.error.flatten() });
  const { departmentId, semesterId, year, q } = qp.data;
  try {
    const notes = await prisma.note.findMany({
      where: {
        departmentId: departmentId ? Number(departmentId) : undefined,
        semesterId: semesterId ? Number(semesterId) : undefined,
        year: year ? Number(year) : undefined,
        OR: q ? [
          { title: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } }
        ] : undefined
      },
      include: {
        department: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true } },
        teacher: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    const shaped = notes.map(n => ({
      id: n.id,
      title: n.title,
      description: n.description,
      file_url: n.fileUrl,
      year: n.year,
      department_id: n.department.id,
      department_name: n.department.name,
      semester_id: n.semester.id,
      semester_name: n.semester.name,
      teacher_id: n.teacher.id,
      teacher_name: n.teacher.name,
      created_at: n.createdAt
    }));
    res.json(shaped);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function createNote(req, res) {
  const p = NoteCreateSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.flatten() });
  try {
    const created = await prisma.note.create({
      data: {
        title: p.data.title,
        description: p.data.description,
        fileUrl: p.data.fileUrl,
        year: p.data.year,
        departmentId: p.data.departmentId,
        semesterId: p.data.semesterId,
        teacherId: req.user.id
      },
      select: { id: true, title: true, description: true, fileUrl: true, year: true, departmentId: true, semesterId: true }
    });
    res.status(201).json(created);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function deleteNote(req, res) {
  try {
    const note = await prisma.note.findUnique({ where: { id: Number(req.params.id) }, select: { teacherId: true } });
    if (!note) return res.status(404).json({ error: 'Not found' });
    if (note.teacherId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    await prisma.note.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
}
