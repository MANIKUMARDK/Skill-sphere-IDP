INSERT OR IGNORE INTO roles (id, name, display_name) VALUES
  ('role-admin', 'admin', 'Administrator'),
  ('role-hr', 'hr', 'Human Resources'),
  ('role-employee', 'employee', 'Employee');

INSERT OR IGNORE INTO employees
  (id, employee_number, first_name, last_name, email, job_title, department, location, manager_name, hire_date, avatar_color)
VALUES
  ('emp-001', 'SS-1001', 'Alex', 'Morgan', 'alex@skillsphere.local', 'Product Designer', 'Product', 'New York', 'Jordan Lee', '2022-03-14', '#7c79d8'),
  ('emp-002', 'SS-1002', 'Samira', 'Khan', 'samira.khan@skillsphere.local', 'People Partner', 'People', 'London', 'Taylor Brooks', '2021-08-02', '#d4858d'),
  ('emp-003', 'SS-1003', 'Daniel', 'Kim', 'daniel.kim@skillsphere.local', 'Software Engineer', 'Engineering', 'Seattle', 'Morgan Chen', '2023-01-09', '#e9a66c'),
  ('emp-004', 'SS-1004', 'Priya', 'Nair', 'priya.nair@skillsphere.local', 'Data Analyst', 'Analytics', 'Austin', 'Jordan Lee', '2020-06-22', '#72a9a0'),
  ('emp-005', 'SS-1005', 'Noah', 'Williams', 'noah.williams@skillsphere.local', 'Customer Success Lead', 'Customer Success', 'Toronto', 'Taylor Brooks', '2019-10-07', '#7899cb'),
  ('emp-006', 'SS-1006', 'Mei', 'Tanaka', 'mei.tanaka@skillsphere.local', 'Marketing Manager', 'Marketing', 'Tokyo', 'Morgan Chen', '2022-11-18', '#bd8bac'),
  ('emp-007', 'SS-1007', 'Lucas', 'Silva', 'lucas.silva@skillsphere.local', 'Operations Specialist', 'Operations', 'Lisbon', 'Jordan Lee', '2024-02-05', '#92a46a'),
  ('emp-008', 'SS-1008', 'Aisha', 'Patel', 'aisha.patel@skillsphere.local', 'UX Researcher', 'Product', 'London', 'Taylor Brooks', '2021-04-12', '#d59662'),
  ('emp-009', 'SS-1009', 'Ethan', 'Chen', 'ethan.chen@skillsphere.local', 'Engineering Manager', 'Engineering', 'Seattle', 'Morgan Chen', '2018-09-24', '#728bb6');

INSERT OR IGNORE INTO users (id, email, password_hash, full_name, role_id, employee_id) VALUES
  ('user-admin', 'admin@skillsphere.local', '__DEMO_PASSWORD_HASH__', 'Avery Johnson', 'role-admin', NULL),
  ('user-hr', 'hr@skillsphere.local', '__DEMO_PASSWORD_HASH__', 'Taylor Brooks', 'role-hr', NULL),
  ('user-alex', 'alex@skillsphere.local', '__DEMO_PASSWORD_HASH__', 'Alex Morgan', 'role-employee', 'emp-001');

INSERT OR IGNORE INTO skills (id, name, category, description) VALUES
  ('skill-leadership', 'Leadership', 'People', 'Set direction, coach others, and create accountability.'),
  ('skill-communication', 'Communication', 'People', 'Share ideas clearly and adapt communication to the audience.'),
  ('skill-strategy', 'Strategic thinking', 'Business', 'Connect day-to-day decisions to longer-term outcomes.'),
  ('skill-data', 'Data literacy', 'Technical', 'Use data to investigate questions and explain decisions.'),
  ('skill-delivery', 'Execution & delivery', 'Business', 'Plan work, manage dependencies, and deliver outcomes reliably.'),
  ('skill-influence', 'Stakeholder influence', 'People', 'Build alignment and trust across teams.'),
  ('skill-design', 'Product discovery', 'Technical', 'Understand user needs and validate product opportunities.');

INSERT OR IGNORE INTO training_programs (id, title, provider, format, duration_hours, skill_id, description) VALUES
  ('training-coaching', 'Coaching conversations', 'SkillSphere Academy', 'Workshop', 6, 'skill-leadership', 'Practice feedback, coaching, and delegation.'),
  ('training-storytelling', 'Data storytelling essentials', 'SkillSphere Academy', 'Self-paced', 4, 'skill-data', 'Turn analysis into a clear narrative and recommendation.'),
  ('training-strategy', 'Strategic thinking lab', 'SkillSphere Academy', 'Workshop', 8, 'skill-strategy', 'Build strategic options and communicate trade-offs.'),
  ('training-influence', 'Influence without authority', 'SkillSphere Academy', 'Cohort', 10, 'skill-influence', 'Build partnerships and gain alignment across teams.'),
  ('training-discovery', 'Customer discovery sprint', 'SkillSphere Academy', 'Self-paced', 5, 'skill-design', 'Plan interviews, synthesize insights, and test hypotheses.');

INSERT OR IGNORE INTO evaluations
  (id, employee_id, assessor_id, performance_score, potential_score, performance_notes, potential_notes, review_period, evaluated_at)
VALUES
  ('eval-001', 'emp-001', 'user-hr', 3, 3, 'Consistently delivers thoughtful product work and strong outcomes.', 'Ready to broaden influence and lead a cross-functional initiative.', '2026 H2', '2026-11-28T10:00:00.000Z'),
  ('eval-002', 'emp-002', 'user-hr', 2, 3, 'Reliable delivery with opportunity to strengthen prioritization.', 'Demonstrates curiosity and capacity for broader strategic scope.', '2026 H2', '2026-11-28T10:15:00.000Z'),
  ('eval-003', 'emp-003', 'user-hr', 1, 1, 'Needs support establishing a predictable delivery rhythm.', 'Focus on role mastery and confidence before expanding scope.', '2026 H2', '2026-11-28T10:30:00.000Z'),
  ('eval-004', 'emp-004', 'user-hr', 2, 2, 'Meets expectations and produces careful analysis.', 'Can grow through ownership of a visible, cross-team project.', '2026 H2', '2026-11-28T10:45:00.000Z'),
  ('eval-005', 'emp-005', 'user-hr', 3, 2, 'Strong customer outcomes and dependable execution.', 'Could extend impact by developing coaching and team leadership.', '2026 H2', '2026-11-28T11:00:00.000Z'),
  ('eval-006', 'emp-006', 'user-hr', 1, 3, 'Recent delivery has been uneven during a period of change.', 'Shows strong learning agility and potential for a new challenge.', '2026 H2', '2026-11-28T11:15:00.000Z'),
  ('eval-007', 'emp-007', 'user-hr', 1, 2, 'Building consistency against role expectations.', 'Responds well to feedback and can grow with clear milestones.', '2026 H2', '2026-11-28T11:30:00.000Z'),
  ('eval-008', 'emp-008', 'user-hr', 3, 1, 'Delivers consistently high-quality research and synthesis.', 'Growth focus is deepening expertise within the current track.', '2026 H2', '2026-11-28T11:45:00.000Z'),
  ('eval-009', 'emp-009', 'user-hr', 2, 1, 'Provides a steady foundation and is building consistency in the new role.', 'Growth focus is deepening expertise within the current track.', '2026 H2', '2026-11-28T12:00:00.000Z');

INSERT OR IGNORE INTO potential_assessments (id, evaluation_id, assessor_id, rating, evidence, assessed_at)
SELECT 'potential-' || id, id, assessor_id, potential_score, potential_notes, evaluated_at FROM evaluations;

INSERT OR IGNORE INTO classifications
  (id, evaluation_id, employee_id, performance_level, potential_level, category_key, category_name, classified_at)
VALUES
  ('class-001', 'eval-001', 'emp-001', 'high', 'high', 'high-high', 'High Performance – High Potential', '2026-11-28T10:00:00.000Z'),
  ('class-002', 'eval-002', 'emp-002', 'medium', 'high', 'medium-high', 'Medium Performance – High Potential', '2026-11-28T10:15:00.000Z'),
  ('class-003', 'eval-003', 'emp-003', 'low', 'low', 'low-low', 'Low Performance – Low Potential', '2026-11-28T10:30:00.000Z'),
  ('class-004', 'eval-004', 'emp-004', 'medium', 'medium', 'medium-medium', 'Medium Performance – Medium Potential', '2026-11-28T10:45:00.000Z'),
  ('class-005', 'eval-005', 'emp-005', 'high', 'medium', 'high-medium', 'High Performance – Medium Potential', '2026-11-28T11:00:00.000Z'),
  ('class-006', 'eval-006', 'emp-006', 'low', 'high', 'low-high', 'Low Performance – High Potential', '2026-11-28T11:15:00.000Z'),
  ('class-007', 'eval-007', 'emp-007', 'low', 'medium', 'low-medium', 'Low Performance – Medium Potential', '2026-11-28T11:30:00.000Z'),
  ('class-008', 'eval-008', 'emp-008', 'high', 'low', 'high-low', 'High Performance – Low Potential', '2026-11-28T11:45:00.000Z'),
  ('class-009', 'eval-009', 'emp-009', 'medium', 'low', 'medium-low', 'Medium Performance – Low Potential', '2026-11-28T12:00:00.000Z');

INSERT OR IGNORE INTO idps
  (id, employee_id, owner_id, title, focus_area, status, start_date, target_date)
VALUES
  ('idp-001', 'emp-001', 'user-hr', 'Broaden product leadership', 'Leadership & influence', 'active', '2026-09-01', '2027-03-31'),
  ('idp-002', 'emp-002', 'user-hr', 'Build strategic people partnership', 'Strategy & communication', 'active', '2026-10-01', '2027-04-30'),
  ('idp-003', 'emp-003', 'user-hr', 'Strengthen delivery foundations', 'Execution & delivery', 'active', '2026-10-01', '2027-01-31'),
  ('idp-004', 'emp-004', 'user-hr', 'Grow cross-functional impact', 'Influence & storytelling', 'active', '2026-09-15', '2027-03-31'),
  ('idp-005', 'emp-005', 'user-hr', 'Develop as a people leader', 'Leadership & coaching', 'active', '2026-09-01', '2027-03-31'),
  ('idp-006', 'emp-006', 'user-hr', 'Reset delivery and explore scope', 'Execution & discovery', 'active', '2026-10-01', '2027-03-31'),
  ('idp-007', 'emp-007', 'user-hr', 'Build consistent role mastery', 'Execution & communication', 'active', '2026-10-01', '2027-02-28'),
  ('idp-008', 'emp-008', 'user-hr', 'Deepen product discovery expertise', 'Product discovery', 'active', '2026-09-01', '2027-03-31'),
  ('idp-009', 'emp-009', 'user-hr', 'Prepare for broader leadership scope', 'Strategy & coaching', 'active', '2026-08-01', '2027-03-31');

INSERT OR IGNORE INTO idp_skills (id, idp_id, skill_id, current_level, target_level) VALUES
  ('idps-001', 'idp-001', 'skill-influence', 3, 4), ('idps-002', 'idp-001', 'skill-leadership', 3, 4),
  ('idps-003', 'idp-002', 'skill-strategy', 2, 4), ('idps-004', 'idp-002', 'skill-communication', 3, 4),
  ('idps-005', 'idp-003', 'skill-delivery', 2, 3), ('idps-006', 'idp-003', 'skill-communication', 2, 3),
  ('idps-007', 'idp-004', 'skill-data', 3, 4), ('idps-008', 'idp-004', 'skill-influence', 2, 3),
  ('idps-009', 'idp-005', 'skill-leadership', 3, 4), ('idps-010', 'idp-005', 'skill-communication', 4, 5),
  ('idps-011', 'idp-006', 'skill-delivery', 2, 3), ('idps-012', 'idp-006', 'skill-design', 3, 4),
  ('idps-013', 'idp-007', 'skill-delivery', 2, 3), ('idps-014', 'idp-007', 'skill-communication', 2, 3),
  ('idps-015', 'idp-008', 'skill-design', 4, 5), ('idps-016', 'idp-008', 'skill-influence', 3, 4),
  ('idps-017', 'idp-009', 'skill-leadership', 4, 5), ('idps-018', 'idp-009', 'skill-strategy', 4, 5);

INSERT OR IGNORE INTO goals
  (id, idp_id, title, description, horizon, due_date, status, progress, training_program_id)
VALUES
  ('goal-001', 'idp-001', 'Lead a cross-functional discovery', 'Facilitate a discovery sprint with Product and Engineering.', 'short-term', '2027-01-31', 'in-progress', 65, 'training-influence'),
  ('goal-002', 'idp-001', 'Mentor a product team member', 'Agree on a monthly coaching cadence and reflect on outcomes.', 'long-term', '2027-03-31', 'not-started', 0, 'training-coaching'),
  ('goal-003', 'idp-002', 'Present a people strategy proposal', 'Connect workforce insights to one measurable business outcome.', 'short-term', '2027-02-28', 'in-progress', 40, 'training-strategy'),
  ('goal-004', 'idp-002', 'Complete stakeholder feedback round', 'Gather feedback from three partner teams and reflect.', 'long-term', '2027-04-30', 'not-started', 0, 'training-influence'),
  ('goal-005', 'idp-003', 'Agree on weekly delivery milestones', 'Review work-in-progress with the manager each week.', 'short-term', '2027-01-15', 'in-progress', 50, NULL),
  ('goal-006', 'idp-003', 'Complete a paired delivery project', 'Ship one scoped improvement with a peer and review learnings.', 'long-term', '2027-01-31', 'not-started', 0, NULL),
  ('goal-007', 'idp-004', 'Share an analytics story with leadership', 'Present an insight and recommendation to a partner group.', 'short-term', '2027-01-31', 'completed', 100, 'training-storytelling'),
  ('goal-008', 'idp-004', 'Lead a cross-team analysis', 'Own an analysis from framing through stakeholder decision.', 'long-term', '2027-03-31', 'in-progress', 55, 'training-influence'),
  ('goal-009', 'idp-005', 'Complete a coaching practice series', 'Use one coaching technique in four team conversations.', 'short-term', '2027-01-31', 'in-progress', 75, 'training-coaching'),
  ('goal-010', 'idp-005', 'Delegate a full customer initiative', 'Set outcomes, delegate ownership, and review results together.', 'long-term', '2027-03-31', 'not-started', 0, 'training-coaching'),
  ('goal-011', 'idp-006', 'Establish a delivery review routine', 'Use a lightweight weekly plan and reflect with the manager.', 'short-term', '2027-01-31', 'in-progress', 30, NULL),
  ('goal-012', 'idp-006', 'Run a customer discovery sprint', 'Partner with a peer to test a new campaign hypothesis.', 'long-term', '2027-03-31', 'not-started', 0, 'training-discovery'),
  ('goal-013', 'idp-007', 'Complete an operations improvement', 'Document baseline, make one improvement, and share the result.', 'short-term', '2027-01-31', 'in-progress', 45, NULL),
  ('goal-014', 'idp-007', 'Present a process improvement proposal', 'Use feedback to clarify the problem, options, and next step.', 'long-term', '2027-02-28', 'not-started', 0, 'training-storytelling'),
  ('goal-015', 'idp-008', 'Complete a customer discovery sprint', 'Conduct interviews, synthesize findings, and share a readout.', 'short-term', '2027-01-31', 'in-progress', 80, 'training-discovery'),
  ('goal-016', 'idp-008', 'Coach a team on research planning', 'Share a repeatable discovery playbook with a product team.', 'long-term', '2027-03-31', 'not-started', 0, 'training-coaching'),
  ('goal-017', 'idp-009', 'Sponsor a leadership development circle', 'Coach peers and document lessons from the first session.', 'short-term', '2027-01-31', 'in-progress', 60, 'training-coaching'),
  ('goal-018', 'idp-009', 'Draft a succession and transition plan', 'Partner with leadership to identify readiness milestones.', 'long-term', '2027-03-31', 'not-started', 0, 'training-strategy');

INSERT OR IGNORE INTO progress_updates (id, goal_id, author_id, progress, note, created_at) VALUES
  ('update-001', 'goal-001', 'user-alex', 65, 'Discovery interviews are complete; synthesis is underway.', '2026-11-20T14:00:00.000Z'),
  ('update-002', 'goal-007', 'user-hr', 100, 'Shared the findings and recommendation with the leadership team.', '2026-11-18T14:00:00.000Z');
