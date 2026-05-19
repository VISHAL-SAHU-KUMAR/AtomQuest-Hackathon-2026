# Frontend Architecture

This frontend uses a feature-first structure so each business capability stays easy to maintain.

```text
src/
├── app/
│   ├── App.jsx
│   └── routes/
│       ├── ProtectedRoute.jsx
│       └── RoleHome.jsx
├── features/
│   ├── admin/
│   │   ├── pages/
│   │   └── services/
│   ├── auth/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── check-ins/
│   │   ├── pages/
│   │   └── services/
│   ├── dashboard/
│   │   ├── pages/
│   │   └── services/
│   ├── goals/
│   │   ├── pages/
│   │   └── services/
│   └── reports/
│       ├── pages/
│       └── services/
├── layouts/
│   └── AppLayout.jsx
└── shared/
    ├── components/
    ├── constants/
    ├── hooks/
    └── lib/
```

## Conventions

- Put feature screens in `features/<feature>/pages`.
- Put feature API calls in `features/<feature>/services`.
- Put reusable UI in `shared/components`.
- Put reusable hooks in `shared/hooks`.
- Put global API setup and utilities in `shared/lib`.
- Put app routing and route guards in `app/routes`.
- Keep layout shells in `layouts`.

Pages should call feature services, not hard-code API endpoints directly. This keeps endpoints centralized and makes later backend changes safer.

