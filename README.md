# SkillSphere – Next-Gen Individual Development Plan

SkillSphere is an academic talent-development platform that combines performance and potential assessments in a 3×3 Nine-Box Matrix and helps employees and HR teams follow practical, measurable development plans.

## Abstract

Organizations often evaluate performance and potential in separate spreadsheets, making it difficult to compare talent consistently or turn ratings into meaningful growth. SkillSphere provides a lightweight, role-aware application for recording assessment history, visualizing the latest employee classifications, identifying development needs, and tracking learning goals. The application is intended for demonstration and learning; it is not an automated employment decision system.

## Problem statement

Disconnected assessment records and generic development plans make it hard for employees and HR teams to understand strengths, close skill gaps, and follow progress over time. A consistent assessment model and a shared development workspace can make those conversations more transparent and actionable.

## Objectives

- Manage administrator, HR, and employee accounts with role-based access.
- Maintain employee profiles and a dated history of performance and potential assessments.
- Classify the latest assessment in a complete 3×3 Nine-Box Matrix.
- Create development plans with skill gaps, training activities, time horizons, and trackable goals.
- Summarize workforce and learning progress in a responsive dashboard and downloadable reports.

## Proposed system and features

- **Authentication and access:** JWT-backed sign-in, administrator/HR/employee roles, and employee-scoped access to profiles and plans.
- **Employee evaluations:** validated 1–3 performance and potential ratings, notes, assessor identity, and immutable evaluation history.
- **Nine-Box Matrix:** Low, Medium, and High for both axes; employees appear in the cell determined by their latest assessment.
- **Individual Development Plans:** skill-gap records, suggested training, short- and long-term goals, progress tracking, and plan status.
- **Dashboard and reports:** employee totals, assessment distributions, matrix counts, goal completion, training status, employee search, and CSV downloads.
- **Demonstration data:** seeded accounts and employees for a local presentation.

Ratings are discussion aids, not objective measures of a person's worth. SkillSphere does not make hiring, promotion, compensation, or termination decisions.

## Technologies

- **Frontend:** React, Vite, JavaScript, and responsive CSS.
- **Backend:** Node.js 22+, Express, and JSON Web Tokens.
- **Database:** SQLite using Node's built-in `node:sqlite` module; no native database package is required.
- **Validation/security basics:** API-side input checks, bcrypt password hashes, role checks, parameterized SQL, and environment-based configuration.

## System architecture

```text
Browser (React / Vite)
       │ JSON + Bearer JWT
       ▼
Express REST API ─── Authentication / role authorization
       │
       ▼
SQLite (schema + local demo seed)
```

See [docs/architecture.md](docs/architecture.md) and [docs/database-schema.md](docs/database-schema.md).

## Folder structure

```text
.
├── assets/                 # Project media and diagrams
├── backend/
│   ├── src/                # Express API, validation, and database setup
│   └── tests/              # API/domain tests
├── database/
│   ├── schema.sql          # SQLite schema
│   └── sample-data.sql     # Local demonstration records
├── docs/                   # Architecture, schema, feature guide, abstract
└── frontend/
    ├── src/                # React application and styles
    └── index.html
```

## Prerequisites

- Node.js 22 or newer (includes `node:sqlite`) and npm.
- A modern browser.

## Installation

```bash
npm install
npm --prefix backend install
npm --prefix frontend install
Copy-Item backend/.env.example backend/.env
```

On macOS/Linux, replace the final command with `cp backend/.env.example backend/.env`. The root `.env.example` documents the shared settings; the backend reads `backend/.env`.

## Environment configuration

Set `PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `DATABASE_PATH`, `FRONTEND_ORIGIN`, and `DEMO_PASSWORD` in `backend/.env`. Replace the development JWT secret before exposing the API beyond your computer. The database is created on first start at `backend/data/skillsphere.sqlite` unless `DATABASE_PATH` points elsewhere.

## Database setup

Starting the API creates tables from `database/schema.sql` and loads `database/sample-data.sql` once for a new database. The sample SQL contains a password-hash placeholder; the seed script replaces it with a bcrypt hash of `DEMO_PASSWORD`. To reset local demo data, stop the API and delete only your local SQLite database file, then restart.

## Demo accounts

All seeded users use the password configured by `DEMO_PASSWORD` (default: `SkillSphere@123`).

| Role | Email |
|---|---|
| Admin | `admin@skillsphere.local` |
| HR | `hr@skillsphere.local` |
| Employee | `alex@skillsphere.local` |

Change the demo password before any shared demonstration. These accounts and sample employees are local demo data, not production identities.

## Run the project

Open two terminals from the repository root:

```bash
npm run dev:backend
npm run dev:frontend
```

Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). The API listens on `http://localhost:4000`; Vite proxies `/api` requests to it. Run `npm test` for backend tests and `npm run build` for a production frontend build.

## Documentation

- [Architecture](docs/architecture.md)
- [Database schema](docs/database-schema.md)
- [Features and demo guide](docs/features.md)
- [Project abstract](docs/project-abstract.md)

## Future enhancements

- Organization-specific rating rubrics, calibration workflows, and audit exports.
- Email invitations, password reset, and managed identity integration.
- More advanced skill taxonomies and configurable training catalogs.
- Accessibility/usability studies and privacy reviews with representative users.
- Deployment hardening, backups, observability, and production database support.

## License

This project is distributed under the GNU General Public License v3.0. See [LICENSE](LICENSE).
