# Database schema

The executable SQLite DDL is maintained in [`../database/schema.sql`](../database/schema.sql); reproducible demonstration records are in [`../database/sample-data.sql`](../database/sample-data.sql).

## Entities

| Table | Purpose and relationships |
|---|---|
| `roles` | The three supported roles: `admin`, `hr`, and `employee`. |
| `employees` | Directory/profile record with employee number, role details, location, manager, and hire date. |
| `users` | Sign-in identities with bcrypt password hashes, role, active state, and optional employee profile link. |
| `evaluations` | Immutable dated review entries with 1–3 performance and potential scores, assessor, cycle, and evidence notes. |
| `potential_assessments` | Potential-specific assessment evidence linked one-to-one with an evaluation. |
| `classifications` | A dated snapshot of the 3×3 category derived from the corresponding evaluation. |
| `skills` | Reusable development skills with category and description. |
| `training_programs` | Learning catalog items that can be associated with a skill. |
| `idps` | Employee development plan, focus area, owner, dates, and status. |
| `idp_skills` | Skill-gap snapshot for a plan, with current and target levels (1–5). |
| `goals` | Short- and long-term measurable plan goals, due date, progress, status, and optional training recommendation. |
| `progress_updates` | Dated history of goal progress and notes, linked to the author where available. |

## Important constraints

- SQLite foreign keys are enabled. Deleting an employee cascades to assessments, classifications, plans, and goals; user links to deleted employee records are nulled.
- Scores are constrained to 1–3. Skill levels and progress percentages are constrained to 1–5 and 0–100 respectively.
- User roles and progress states use checked values; employee email/number, user email, skill names, and plan-skill pairs are unique.
- Indexes support latest employee evaluations and plan/goal lookups.
- The `evaluations` and `classifications` tables preserve the historical result. Current matrix placements use the newest evaluation by date, with evaluation ID as a deterministic tie breaker.

## Rating and category mapping

Scores map to levels as follows: `1 = low`, `2 = medium`, and `3 = high`. The classification key is `performanceLevel-potentialLevel` (for example `high-medium`). The category name spells out both dimensions (for example, **High Performance – Medium Potential**). The matrix renders performance vertically from High to Low and potential horizontally from Low to High.

## Demo seeding

The schema is created on API startup. For a database without role rows, the application executes the sample SQL after replacing `__DEMO_PASSWORD_HASH__` with a bcrypt hash of `DEMO_PASSWORD`. Sample accounts use a dedicated local demonstration password; change it before sharing a demo. Never add real personnel records to the committed SQL.
