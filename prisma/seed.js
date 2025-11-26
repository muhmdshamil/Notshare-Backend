import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Departments
  const cs = await prisma.department.upsert({
    where: { name: 'Computer Science' },
    update: {},
    create: { name: 'Computer Science' }
  });
  const ee = await prisma.department.upsert({
    where: { name: 'Electronics' },
    update: {},
    create: { name: 'Electronics' }
  });

  // Ensure Semesters 1..6 for both departments
  const currentYear = new Date().getFullYear();
  for (const dept of [cs, ee]) {
    const existing = await prisma.semester.findMany({ where: { departmentId: dept.id } });
    const existingNames = new Set(existing.map(s => s.name));
    const toCreate = ['1','2','3','4','5','6']
      .filter(n => !existingNames.has(n))
      .map(name => ({ name, year: currentYear, departmentId: dept.id }));
    if (toCreate.length) {
      await prisma.semester.createMany({ data: toCreate, skipDuplicates: true });
    }
  }

  // Teacher user
  const passwordHash = await bcrypt.hash('Passw0rd!', 10);
  await prisma.user.upsert({
    where: { email: 'teacher@example.com' },
    update: { passwordHash, role: 'teacher' },
    create: { name: 'Senior Teacher', email: 'teacher@example.com', passwordHash, role: 'teacher' }
  });

  console.log('Seed completed');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
