# Not Sharing Platform - Backend

Stack: Node.js, Express, PostgreSQL, JWT (roles: student, teacher)

## Setup
1. Install Node 18+ and PostgreSQL 14+.
2. Create database `notshare` (or change `DATABASE_URL` in `.env`).
3. Copy `.env.example` to `.env` and set values.
4. Install deps:
```
npm install
```
5. Initialize DB (tables + seed):
```
npm run db:reset
```
6. Start API (dev):
```
npm run dev
```

Default teacher login (from seed):
- email: teacher@example.com
- password: Passw0rd!

## API Overview
- POST `/api/auth/register` (student)
- POST `/api/auth/login`
- GET `/api/departments`
- POST `/api/departments` (teacher)
- GET `/api/departments/:id/semesters`
- POST `/api/departments/:id/semesters` (teacher)
- GET `/api/notes` (filters: departmentId, semesterId, year, q)
- POST `/api/notes` (teacher)
- DELETE `/api/notes/:id` (teacher-owner)

