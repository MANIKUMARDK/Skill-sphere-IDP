# Features and demonstration guide

SkillSphere provides a working local demonstration of an employee growth and assessment workflow.

## Sign in

Run the API and frontend, then use one of the local demonstration accounts:

| Role | Email |
|---|---|
| Admin | `admin@skillsphere.local` |
| HR | `hr@skillsphere.local` |
| Employee | `alex@skillsphere.local` |

The local demo password is `SkillSphere@123` by default, configurable through `DEMO_PASSWORD`. The sign-in screen also has quick-fill buttons for HR and employee accounts. Employee logins are scoped to Alex's linked profile and plan.

## Overview

Dashboard cards and the performance/potential distributions summarize latest assessments and development goal progress. The Nine-Box preview and people list can open employee profiles. Dashboard metrics are computed by the API from SQLite records.

## Employee profiles

HR and admins can add people and edit name, title, department, location, and manager details. A profile shows job information and dated assessment history. Employee identities/accounts are separate from directory records; this demo does not create login accounts for newly added people.

## Assessments and matrix

HR/admin users can add an H2 review with integer performance and potential ratings from Low (1), Medium (2), and High (3), plus evidence notes. Saving the assessment stores its history, derives the corresponding one of nine categories, and updates the latest matrix placement. The matrix lists employees by their latest review.

The matrix is intended to support a two-way conversation about context and growth. It should not be used by itself to make employment decisions.

## Development plans and learning

HR/admin users can create a plan with an employee, focus area, dates, and optional short- and long-term goal titles. A new plan gets a starter skill-gap entry, two actionable starter goals, and a suggested training program when its focus area matches the local catalog. Plan detail shows the skill levels, goal horizons/due dates, linked training, and a progress slider.

Employees can view their own plan and update the progress of their goals. Completing a goal at 100% sets it to completed; all updates are recorded with author and timestamp.

## Reports

The Reports & Learning page lists the training catalog and exposes CSV downloads for evaluation history and current plan progress. Reports are generated in the browser from the current user's authorized API results.

## Current demonstration limits

- No account creation, password reset, email workflow, or organization tenancy.
- Local seed data and fixed sample training catalog.
- No PDF export, advanced filters, calibration workflow, or production hosting setup.
- No automated recommendations beyond selecting related sample training by the entered focus area.
- A new plan creates two starter goals; detailed goal editing and skill taxonomy administration are future work.
