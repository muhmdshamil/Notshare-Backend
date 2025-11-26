import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { requireAuth } from '../middleware/auth.js';
import { prisma } from '../db/db.js';

const router = express.Router();

// Prisma client comes from shared db module

// Set up upload directory
const uploadDir = path.join(process.cwd(), 'uploads', 'syllabus');
fs.mkdirSync(uploadDir, { recursive: true });

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '';
    cb(null, 'syllabus-' + unique + ext);
  },
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Global error handler for Prisma
const handlePrismaError = (error, res) => {
  console.error('Prisma error:', error);
  return res.status(500).json({ 
    error: 'Database operation failed',
    details: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
};

// Get all syllabus with optional filters
router.get('/', async (req, res) => {
  try {
    const { department, semester, year } = req.query;
    
    const where = {};
    if (department) where.departmentId = parseInt(department);
    if (semester) where.semesterId = parseInt(semester);
    if (year) where.year = parseInt(year);

    const syllabus = await prisma.syllabus.findMany({
      where,
      include: {
        department: true,
        semester: true
      },
      orderBy: {
        year: 'desc'
      }
    });

    res.json(syllabus);
  } catch (error) {
    console.error('Error fetching syllabus:', error);
    res.status(500).json({ error: 'Failed to fetch syllabus', details: error.message });
  }
});

// Create new syllabus with file upload
router.post('/', requireAuth, upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ 
      error: 'No file uploaded'
    });
  }

  const { title, description, departmentId, semesterId, year } = req.body;
  
  // Validate required fields
  if (!title || !departmentId || !semesterId || !year) {
    // Clean up the uploaded file if validation fails
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ 
      error: 'Missing required fields',
      required: ['title', 'departmentId', 'semesterId', 'year']
    });
  }

  try {
    // Create the syllabus record
    const syllabus = await prisma.syllabus.create({
      data: {
        title: title.trim(),
        description: description ? description.trim() : null,
        fileUrl: `/uploads/syllabus/${req.file.filename}`,
        year: parseInt(year),
        department: { connect: { id: parseInt(departmentId) } },
        semester: { connect: { id: parseInt(semesterId) } }
      },
      include: {
        department: true,
        semester: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Syllabus uploaded successfully',
      data: syllabus
    });

  } catch (error) {
    console.error('Error creating syllabus:', error);
    
    // Clean up the uploaded file if there was an error
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error('Error cleaning up file:', err);
      }
    }
    
    // Handle Prisma errors specifically
    if (error.code) {
      return handlePrismaError(error, res);
    }
    
    res.status(500).json({
      error: 'Failed to create syllabus',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Delete syllabus
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await prisma.syllabus.delete({
      where: { id: parseInt(id) }
    });

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting syllabus:', error);
    res.status(500).json({ error: 'Failed to delete syllabus' });
  }
});

export default router;
