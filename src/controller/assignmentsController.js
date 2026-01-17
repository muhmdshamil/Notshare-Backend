import { prisma } from '../db/db.js';

// Teacher: list my assignments
export const listTeacherAssignments = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const items = await prisma.assignment.findMany({
      where: { teacherId },
      orderBy: { createdAt: 'desc' },
      include: {
        course: { select: { id: true, name: true, code: true } },
        _count: { select: { submissions: true } },
      },
    });
    const shaped = items.map(a => ({
      ...a,
      // Provide an array-like so UI can read .length without fetching all submissions
      submissions: Array.from({ length: a?._count?.submissions || 0 }),
    }));
    res.json(shaped);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Teacher: list submissions for my assignment, with student details
export const listAssignmentSubmissionsForTeacher = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const assignmentId = Number(req.params.id);
    if (!assignmentId) return res.status(400).json({ message: 'Invalid assignment id' });

    // Ensure the assignment belongs to this teacher
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      select: { id: true, teacherId: true },
    });
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    if (assignment.teacherId !== teacherId) return res.status(403).json({ message: 'Forbidden' });

    const submissions = await prisma.assignmentSubmission.findMany({
      where: { assignmentId },
      orderBy: { submittedAt: 'desc' },
      select: {
        id: true,
        submittedAt: true,
        fileUrl: true,
        grade: true,
        note: true,
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            rollNo: true,
            department: { select: { id: true, name: true } },
            semester: { select: { id: true, name: true, year: true } },
          },
        },
      },
    });

    res.json(submissions);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Teacher: create assignment
export const createAssignment = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const { title, description, dueDate, courseId } = req.body ?? {};
    if (!title || !dueDate || !courseId) {
      return res.status(400).json({ message: 'title, dueDate, courseId are required' });
    }
    const course = await prisma.course.findUnique({ where: { id: Number(courseId) }, select: { id: true, teacherId: true } });
    if (!course || course.teacherId !== teacherId) {
      return res.status(400).json({ message: 'Invalid course' });
    }
    const created = await prisma.assignment.create({
      data: {
        title: String(title).trim(),
        description: description ? String(description).trim() : null,
        dueDate: new Date(dueDate),
        courseId: Number(courseId),
        teacherId,
      },
      include: { course: { select: { id: true, name: true, code: true } } },
    });
    res.status(201).json(created);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Student: list assignments relevant to student's department/semester
export const listStudentAssignments = async (req, res) => {
  try {
    const studentId = Number(req.user.id);

    // Get student details to filter by department and semester
    const student = await prisma.user.findUnique({
      where: { id: studentId },
      select: { departmentId: true, semesterId: true }
    });

    if (!student) {
      console.error('listStudentAssignments - Student not found for ID:', studentId);
      return res.status(404).json({ message: 'Student not found' });
    }

    console.log('Fetching assignments for student:', {
      studentId,
      dept: student.departmentId,
      sem: student.semesterId
    });

    // Temporarily disabled strict filtering for debugging
    const where = {};
    console.log('DEBUG: Fetching ALL assignments for student:', studentId);

    /*
    const courseFilter = {};
    if (student.departmentId) courseFilter.departmentId = student.departmentId;
    if (student.semesterId) courseFilter.semesterId = student.semesterId;
    if (Object.keys(courseFilter).length > 0) {
      where.course = { is: courseFilter };
    }
    */

    const items = await prisma.assignment.findMany({
      where,
      orderBy: { dueDate: 'asc' },
      include: {
        course: { select: { id: true, name: true, code: true } },
        submissions: { where: { studentId }, select: { id: true, submittedAt: true, grade: true, fileUrl: true } },
        _count: { select: { submissions: true } },
      },
    });

    console.log(`Found ${items.length} assignments for student ${studentId}`);
    res.json(items);
  } catch (e) {
    console.error('listStudentAssignments error:', e);
    res.status(500).json({ message: 'Server error' });
  }
};

// Student: submit or resubmit assignment
export const submitAssignment = async (req, res) => {
  try {
    const studentId = req.user.id;
    const assignmentId = Number(req.params.id);
    const { fileUrl, note } = req.body ?? {};
    if (!assignmentId || !fileUrl) return res.status(400).json({ message: 'fileUrl is required' });

    // Basic validation: assignment exists
    const assignment = await prisma.assignment.findUnique({ where: { id: assignmentId }, select: { id: true } });
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    const sub = await prisma.assignmentSubmission.upsert({
      where: { assignmentId_studentId: { assignmentId, studentId } },
      update: { fileUrl, note: note ? String(note).trim() : null, submittedAt: new Date() },
      create: { assignmentId, studentId, fileUrl, note: note ? String(note).trim() : null },
    });
    res.status(201).json(sub);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};
