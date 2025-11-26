import { z } from 'zod';

// Auth
export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.literal('student').default('student'),
  // Optional student details
  rollNo: z.string().min(1).optional(),
  batch: z.string().min(4).optional(),
  departmentId: z.coerce.number().int().optional()
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

// Department
export const DepartmentCreateSchema = z.object({
  name: z.string().min(2, 'Department name too short'),
});

// Semester (departmentId comes from route param)
export const SemesterCreateSchema = z.object({
  name: z.enum(['1','2','3','4','5','6'], {
    required_error: 'Semester is required'
  }),
  year: z.coerce.number().int().min(1, 'Year must be >= 1'),
});

// Notes
export const NoteCreateSchema = z.object({
  title: z.string().min(2, 'Title too short'),
  description: z.string().min(1, 'Description required'),
  fileUrl: z.string().url('fileUrl must be a valid URL'),
  departmentId: z.coerce.number().int(),
  semesterId: z.coerce.number().int(),
  year: z.coerce.number().int().min(1),
});

export const NoteListQuerySchema = z.object({
  departmentId: z.string().optional(),
  semesterId: z.string().optional(),
  year: z.string().optional(),
  q: z.string().optional(),
});
