# Contributing to SkillSphere

Thanks for helping improve this academic project. Keep contributions small, explain the user need they address, and avoid using real employee or sensitive personal data in demos or tests.

## Local setup

1. Install Node.js 22+.
2. From the repository root, run `npm install`, `npm --prefix backend install`, and `npm --prefix frontend install`.
3. Copy `backend/.env.example` to `backend/.env` and set a private `JWT_SECRET`.
4. Start the API and frontend in separate terminals with `npm run dev:backend` and `npm run dev:frontend`.

## Before opening a pull request

- Run `npm test` and `npm run build`.
- Keep API validation and authorization on the server; do not rely on hiding UI controls.
- Add focused tests for changed behavior, especially assessment boundaries and role access.
- Never commit `.env` files, credentials, production data, or generated SQLite databases.
- Update the relevant documentation when a feature or setup step changes.
- Preserve the principle that matrix placements are discussion aids, not automated employment decisions.

## Style

Use the existing JavaScript modules, React components, naming conventions, and CSS patterns. Prefer small reusable components and explicit error messages. The project is distributed under GPL-3.0; contributions are subject to that license.
