import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Get all students
// @route   GET /api/students
// @access  Private (Admin only)
export const getAllStudents = async (req, res) => {
  try {
    const students = await prisma.user.findMany({
      where: {
        role: 'student'
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    res.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Private (Admin/Owner)
export const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const student = await prisma.user.findUnique({
      where: { 
        id: parseInt(id),
        role: 'student'
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private (Admin/Owner)
export const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;

    const updatedStudent = await prisma.user.update({
      where: { 
        id: parseInt(id),
        role: 'student'
      },
      data: {
        name,
        email
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    });

    res.json(updatedStudent);
  } catch (error) {
    console.error('Error updating student:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private (Admin)
export const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    // First check if student exists
    const student = await prisma.user.findUnique({
      where: { 
        id: parseInt(id),
        role: 'student'
      }
    });

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Delete the student
    await prisma.user.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
