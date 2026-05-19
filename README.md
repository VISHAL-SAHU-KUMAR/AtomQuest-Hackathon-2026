# In-House Goal Setting & Tracking Portal

Production-style full-stack portal for employee goal creation, manager approvals, quarterly check-ins, HR governance, reporting, and auditability.

## Folder Structure

```text
atomquest-goals/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   └── src/
│       ├── config/
│       ├── constants/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       ├── app.js
│       └── server.js
├── frontend/
│   └── src/
│       ├── app/
│       │   └── routes/
│       ├── features/
│       │   ├── admin/
│       │   ├── auth/
│       │   ├── check-ins/
│       │   ├── dashboard/
│       │   ├── goals/
│       │   └── reports/
│       ├── layouts/
│       └── shared/
│           ├── components/
│           ├── constants/
│           ├── hooks/
│           └── lib/
└── supabase/
    └── migrations/
```

## Backend First

The backend is a modular Express API with JWT auth, RBAC middleware, Prisma ORM, audit logging, report export, and optional SMTP notifications.

Key routes:

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/me`
- `GET /api/goals`
- `POST /api/goals`
- `PATCH /api/goals/:id`
- `POST /api/goals/submit`
- `POST /api/goals/review`
- `GET /api/check-ins`
- `POST /api/check-ins`
- `PATCH /api/check-ins/:id/comment`
- `GET /api/admin/users`
- `POST /api/admin/users`
- `POST /api/admin/unlock-goals`
- `POST /api/admin/shared-goals`
- `GET /api/admin/audit-logs`
- `GET /api/reports/dashboard`
- `GET /api/reports/achievements.csv`

Local setup:

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run seed
npm run dev
```

Dummy credentials:

```text
Admin: admin@atomquest.local / Admin@123
Manager: manager@atomquest.local / Manager@123
Employee: employee@atomquest.local / Employee@123
```

## Frontend

The frontend is a responsive React + Vite app with Tailwind CSS, React Router, Axios, Recharts, reusable enterprise UI components, protected routes, and role-specific dashboards.

Local setup:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Database Schema

Prisma models:

- `User`: employees, managers, admins, hierarchy, departments
- `Goal`: employee goals, shared goal references, status, lock state, target, weightage
- `SharedGoal`: HR-owned reusable shared goals
- `CheckIn`: quarterly achievements, comments, calculated progress scores
- `CycleWindow`: configurable goal/check-in windows
- `AuditLog`: who changed what, old value, new value, timestamp

UoM score logic is implemented in `backend/src/services/progress.service.js`:

- Higher is better: `achievement / target`
- Lower is better: `target / achievement`
- Timeline: completion date compared with deadline
- Zero-based: achievement `0` means `100%`, otherwise `0%`

## Architecture

```text
React UI -> Axios API client -> Express routes -> Controllers -> Services -> Prisma -> PostgreSQL
                         JWT auth + RBAC middleware
                         Audit service records mutations
                         Report service exports CSV
```

The frontend persists sessions in local storage and validates routes by role. The backend is the source of truth for permissions, locked goals, approval states, and check-in windows.

## Deployment Guide

Backend on Render/Railway:

1. Create a PostgreSQL database.
2. Set backend environment variables from `backend/.env.example`.
3. Build command: `npm install && npm run prisma:generate && npm run prisma:deploy`
4. Start command: `npm start`
5. Run seed once if you want demo users: `npm run seed`

Frontend on Vercel:

1. Set root directory to `frontend`.
2. Set `VITE_API_URL` to your deployed backend URL plus `/api`.
3. Build command: `npm run build`
4. Output directory: `dist`

Supabase:

The `supabase/migrations` folder contains SQL-compatible relational migrations. Prisma is the primary application ORM for local and hosted PostgreSQL.
