import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db/db.js';
import { RegisterSchema, LoginSchema } from '../zod/index.js';

export async function register(req, res) {
  const parse = RegisterSchema.safeParse(req.body);
  console.log(req.body);
  
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
  const { name, email, password, rollNo, batch, departmentId } = parse.data; // role is enforced as 'student' server-side
  const role = 'student';
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email already registered' });
    
    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        ...(role === 'student' ? {
          rollNo: rollNo || null,
          batch: batch || null,
          departmentId: departmentId ?? null,
        } : {})
      },
      select: { id: true, name: true, email: true, role: true, rollNo: true, batch: true, departmentId: true }
    });
    const user = created;
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
}

export async function login(req, res) {
  const parse = LoginSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
  const { email, password } = parse.data;
  try {
    const u = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true, email: true, role: true, passwordHash: true } });
    if (!u) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, u.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const user = { id: u.id, name: u.name, email: u.email, role: u.role };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
}

export async function me(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        // student-specific fields
        rollNo: true,
        batch: true,
        departmentId: true,
        semesterId: true,
        // relations for names
        department: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true, year: true } },
      }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json(user);
  } catch (_e) {
    return res.status(500).json({ error: 'Server error' });
  }
}

export async function updateMe(req, res) {
  try {
    const { name, email } = req.body ?? {};
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name ? { name } : {}),
        ...(email ? { email } : {}),
      },
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });
    return res.json(updated);
  } catch (e) {
    if (e?.code === 'P2002') {
      return res.status(409).json({ error: 'Email already in use' });
    }
    return res.status(500).json({ error: 'Server error' });
  }
}
