# System architecture

## Overview

SkillSphere is a local, browser-based full-stack application. The React single-page interface communicates with an Express JSON API using bearer tokens. The API validates inputs, applies role and employee-scope checks, classifies ratings, and persists records in SQLite.

```text
React + Vite (5173)
       │ /api requests, JSON, Authorization: Bearer <JWT>
       ▼
Express API (4000)
  ├─ JWT authentication and role checks
  ├─ employee, assessment, matrix, plan, goal, and training routes
  └─ Nine-Box classification domain function
       │ parameterized statements and foreign keys
       ▼
SQLite (backend/data/skillsphere.sqlite)
```

In development Vite proxies `/api` to the Express server. The database is initialized from `database/schema.sql` and the demonstration SQL runs only when the database has no roles. Passwords in the database are bcrypt hashes; the SQL placeholder is replaced at seed time using `DEMO_PASSWORD`.

## Main API routes

| Route | Access | Purpose |
|---|---|---|
| `POST /api/auth/login` | Public | Validate credentials and return a signed JWT and user profile |
| `GET /api/auth/me` | Authenticated | Resolve the current account |
| `GET /api/dashboard` | Authenticated | Return employee, assessment, matrix, goal, and learning summaries; employee accounts see their own data |
| `GET /api/employees`, `GET /api/employees/:id` | Authenticated | Browse employee profiles; employee accounts are restricted to their linked profile |
| `POST /api/employees`, `PATCH /api/employees/:id` | Admin or HR | Create and update employee profile fields |
| `GET /api/evaluations` | Authenticated | Read assessment history, scoped for employee accounts |
| `POST /api/evaluations` | Admin or HR | Validate ratings, save history and potential evidence, and snapshot the Nine-Box classification |
| `GET /api/matrix` | Authenticated | List the latest placement per employee, scoped for employee accounts |
| `GET /api/idps`, `GET /api/idps/:id` | Authenticated | Read plans, skills, training suggestions, and goals with employee-scope checks |
| `POST /api/idps` | Admin or HR | Create a plan with short- and long-term starter goals, skill focus, and relevant training suggestion |
| `PATCH /api/goals/:id/progress` | Authenticated | Update own goal or any goal as admin/HR; save an audit-style progress update |
| `GET /api/training` | Authenticated | Read the demonstration training catalog |

## Access model and boundaries

- `admin` and `hr` may view the organization and manage employee profiles, assessments, and plans.
- `employee` accounts may view only the employee profile, evaluation records, matrix entry, plans, and goal progress tied to their account.
- The UI is not a security boundary: these checks are enforced in the API.
- JWTs expire according to `JWT_EXPIRES_IN`; configure a private, sufficiently long `JWT_SECRET`.
- The CORS origin defaults to the local Vite origin and can be changed through `FRONTEND_ORIGIN`.
- This academic demo does not include account provisioning, password reset, organization tenancy, production secrets management, rate limiting, or deployment hardening.

## Classification

Performance and potential are integer ratings from 1 to 3: Low, Medium, and High. The latest evaluation controls the current display; each new evaluation and classification remains in the historical record. `backend/src/classification.js` contains the complete 3×3 mapping and validates rating bounds.

## Frontend organization

- `frontend/src/App.jsx` holds authenticated workspace state and page-level flows.
- `frontend/src/api.js` handles JSON requests and CSV downloads.
- `frontend/src/styles.css` defines responsive layout and reusable visual patterns.

## Local database

The SQLite database is local-only and ignored by Git. To rebuild the demo, stop the API and remove the specific `backend/data/skillsphere.sqlite` file; the next API start recreates it from the schema and sample data.
