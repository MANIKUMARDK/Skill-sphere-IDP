import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { createAuthMiddleware, canAccessEmployee, requireRoles } from "./auth.js";
import { classify } from "./classification.js";

const employeeSelect = `
  SELECT e.id, e.employee_number AS employeeNumber, e.first_name AS firstName,
         e.last_name AS lastName, e.email, e.job_title AS jobTitle,
         e.department, e.location, e.manager_name AS managerName,
         e.hire_date AS hireDate, e.avatar_color AS avatarColor,
         c.category_key AS categoryKey, c.category_name AS categoryName,
         c.performance_level AS performanceLevel, c.potential_level AS potentialLevel,
         v.performance_score AS performanceScore, v.potential_score AS potentialScore,
         v.evaluated_at AS evaluatedAt
  FROM employees e
  LEFT JOIN evaluations v ON v.id = (
    SELECT latest.id FROM evaluations latest
    WHERE latest.employee_id = e.id
    ORDER BY latest.evaluated_at DESC, latest.id DESC LIMIT 1
  )
  LEFT JOIN classifications c ON c.evaluation_id = v.id
`;

function validText(value, maxLength = 500) {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    employeeId: user.employeeId ?? null
  };
}

function employeeAccess(request, response, employeeId) {
  if (!canAccessEmployee(request.user, employeeId)) {
    response.status(403).json({ error: "You can only view your own employee information." });
    return false;
  }
  return true;
}

export function createApp(database, { jwtSecret, jwtExpiresIn = "8h", frontendOrigin = "http://localhost:5173" }) {
  if (!jwtSecret) {
    throw new Error("JWT_SECRET must be configured before starting the API.");
  }

  const app = express();
  app.use(cors({ origin: frontendOrigin }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_request, response) => response.json({ status: "ok" }));

  app.post("/api/auth/login", (request, response) => {
    const email = typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
    const password = typeof request.body?.password === "string" ? request.body.password : "";

    if (!email || !password || email.length > 254 || password.length > 200) {
      return response.status(400).json({ error: "Enter a valid email address and password." });
    }

    const user = database.prepare(`
      SELECT u.id, u.email, u.password_hash AS passwordHash, u.full_name AS fullName,
             u.employee_id AS employeeId, r.name AS role
      FROM users u JOIN roles r ON r.id = u.role_id
      WHERE lower(u.email) = ? AND u.is_active = 1
    `).get(email);

    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      return response.status(401).json({ error: "Email or password is incorrect." });
    }

    const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: jwtExpiresIn });
    return response.json({ token, user: publicUser(user) });
  });

  const authenticate = createAuthMiddleware(database, jwtSecret);
  app.use("/api", (request, response, next) => {
    if (request.path === "/health" || request.path === "/auth/login") return next();
    return authenticate(request, response, next);
  });

  app.get("/api/auth/me", (request, response) => response.json({ user: publicUser(request.user) }));

  app.get("/api/dashboard", (request, response) => {
    const employeeId = request.user.role === "employee" ? request.user.employeeId : null;
    if (request.user.role === "employee" && !employeeId) {
      return response.status(403).json({ error: "This employee account is not linked to an employee profile." });
    }

    const employeeFilter = employeeId ? "WHERE e.id = ?" : "";
    const classificationFilter = employeeId ? "WHERE e.id = ?" : "";
    const employeeParams = employeeId ? [employeeId] : [];
    const totalEmployees = database.prepare(`SELECT COUNT(*) AS count FROM employees e ${employeeFilter}`).get(...employeeParams).count;
    const performance = database.prepare(`
      SELECT v.performance_score AS score, COUNT(*) AS count
      FROM evaluations v
      JOIN employees e ON e.id = v.employee_id
      WHERE v.id = (SELECT latest.id FROM evaluations latest WHERE latest.employee_id = e.id
                    ORDER BY latest.evaluated_at DESC, latest.id DESC LIMIT 1)
      ${employeeId ? "AND e.id = ?" : ""}
      GROUP BY v.performance_score
    `).all(...employeeParams);
    const potential = database.prepare(`
      SELECT v.potential_score AS score, COUNT(*) AS count
      FROM evaluations v
      JOIN employees e ON e.id = v.employee_id
      WHERE v.id = (SELECT latest.id FROM evaluations latest WHERE latest.employee_id = e.id
                    ORDER BY latest.evaluated_at DESC, latest.id DESC LIMIT 1)
      ${employeeId ? "AND e.id = ?" : ""}
      GROUP BY v.potential_score
    `).all(...employeeParams);
    const matrix = database.prepare(`
      SELECT c.category_key AS categoryKey, COUNT(*) AS count
      FROM classifications c
      JOIN evaluations v ON v.id = c.evaluation_id
      JOIN employees e ON e.id = c.employee_id
      WHERE v.id = (SELECT latest.id FROM evaluations latest WHERE latest.employee_id = e.id
                    ORDER BY latest.evaluated_at DESC, latest.id DESC LIMIT 1)
      ${employeeId ? "AND e.id = ?" : ""}
      GROUP BY c.category_key
    `).all(...employeeParams);
    const goals = database.prepare(`
      SELECT g.status, COUNT(*) AS count, AVG(g.progress) AS averageProgress
      FROM goals g JOIN idps i ON i.id = g.idp_id
      WHERE i.status != 'draft' ${employeeId ? "AND i.employee_id = ?" : ""}
      GROUP BY g.status
    `).all(...employeeParams);
    const training = database.prepare(`
      SELECT COUNT(*) AS total,
        SUM(CASE WHEN g.status = 'completed' THEN 1 ELSE 0 END) AS completed
      FROM goals g JOIN idps i ON i.id = g.idp_id
      WHERE g.training_program_id IS NOT NULL ${employeeId ? "AND i.employee_id = ?" : ""}
    `).get(...employeeParams);
    const recentEmployees = database.prepare(`
      ${employeeSelect}
      ${employeeFilter}
      ORDER BY e.last_name, e.first_name LIMIT 6
    `).all(...employeeParams);

    return response.json({
      totalEmployees,
      performance,
      potential,
      matrix,
      goals,
      training: { total: training.total || 0, completed: training.completed || 0 },
      recentEmployees
    });
  });

  app.get("/api/employees", (request, response) => {
    const search = typeof request.query.search === "string" ? request.query.search.trim().slice(0, 100) : "";
    const filters = [];
    const params = [];
    if (request.user.role === "employee") {
      filters.push("e.id = ?");
      params.push(request.user.employeeId);
    }
    if (search) {
      filters.push("(e.first_name LIKE ? OR e.last_name LIKE ? OR e.department LIKE ? OR e.job_title LIKE ?)");
      const query = `%${search}%`;
      params.push(query, query, query, query);
    }
    const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
    return response.json({ employees: database.prepare(`${employeeSelect} ${where} ORDER BY e.last_name, e.first_name`).all(...params) });
  });

  app.get("/api/employees/:id", (request, response) => {
    if (!employeeAccess(request, response, request.params.id)) return;
    const employee = database.prepare(`${employeeSelect} WHERE e.id = ?`).get(request.params.id);
    if (!employee) return response.status(404).json({ error: "Employee not found." });
    const evaluationHistory = database.prepare(`
      SELECT id, performance_score AS performanceScore, potential_score AS potentialScore,
             performance_notes AS performanceNotes, potential_notes AS potentialNotes,
             review_period AS reviewPeriod, evaluated_at AS evaluatedAt
      FROM evaluations WHERE employee_id = ? ORDER BY evaluated_at DESC
    `).all(request.params.id);
    return response.json({ employee, evaluationHistory });
  });

  app.post("/api/employees", requireRoles("admin", "hr"), (request, response) => {
    const fields = ["firstName", "lastName", "email", "jobTitle", "department", "hireDate"];
    if (!fields.every((field) => field === "hireDate"
      ? validDate(request.body?.[field])
      : validText(request.body?.[field], field === "email" ? 254 : 100))
      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(request.body.email)) {
      return response.status(400).json({ error: "Provide a valid name, work email, job title, department, and hire date." });
    }
    const employee = {
      id: randomUUID(),
      employeeNumber: validText(request.body.employeeNumber, 30) ? request.body.employeeNumber.trim() : `SS-${Date.now()}`,
      firstName: request.body.firstName.trim(),
      lastName: request.body.lastName.trim(),
      email: request.body.email.trim().toLowerCase(),
      jobTitle: request.body.jobTitle.trim(),
      department: request.body.department.trim(),
      location: typeof request.body.location === "string" ? request.body.location.trim().slice(0, 100) : "",
      managerName: typeof request.body.managerName === "string" ? request.body.managerName.trim().slice(0, 100) : "",
      hireDate: request.body.hireDate
    };
    try {
      database.prepare(`
        INSERT INTO employees (id, employee_number, first_name, last_name, email, job_title, department, location, manager_name, hire_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(employee.id, employee.employeeNumber, employee.firstName, employee.lastName, employee.email, employee.jobTitle, employee.department, employee.location, employee.managerName, employee.hireDate);
      return response.status(201).json({ employee: database.prepare(`${employeeSelect} WHERE e.id = ?`).get(employee.id) });
    } catch (error) {
      if (error.code === "ERR_SQLITE_CONSTRAINT_UNIQUE" || error.code === "SQLITE_CONSTRAINT_UNIQUE"
        || error.errcode === 2067 || error.errcode === 1555) {
        return response.status(409).json({ error: "An employee with that email or employee number already exists." });
      }
      throw error;
    }
  });

  app.patch("/api/employees/:id", requireRoles("admin", "hr"), (request, response) => {
    const editable = {
      firstName: "first_name",
      lastName: "last_name",
      jobTitle: "job_title",
      department: "department",
      location: "location",
      managerName: "manager_name"
    };
    const updates = Object.entries(editable)
      .filter(([field]) => request.body?.[field] !== undefined)
      .map(([field, column]) => {
        if (typeof request.body[field] !== "string" || request.body[field].trim().length > 100) {
          return null;
        }
        return [column, request.body[field].trim()];
      });
    if (!updates.length || updates.some((update) => update === null)) {
      return response.status(400).json({ error: "Provide at least one valid employee profile field to update." });
    }
    const result = database.prepare(`
      UPDATE employees SET ${updates.map(([column]) => `${column} = ?`).join(", ")} WHERE id = ?
    `).run(...updates.map(([, value]) => value), request.params.id);
    if (!result.changes) return response.status(404).json({ error: "Employee not found." });
    return response.json({ employee: database.prepare(`${employeeSelect} WHERE e.id = ?`).get(request.params.id) });
  });

  app.get("/api/evaluations", (request, response) => {
    const employeeId = request.user.role === "employee" ? request.user.employeeId : null;
    if (request.user.role === "employee" && !employeeId) {
      return response.status(403).json({ error: "This employee account is not linked to an employee profile." });
    }
    const rows = database.prepare(`
      SELECT v.id, v.employee_id AS employeeId, e.first_name || ' ' || e.last_name AS employeeName,
             v.performance_score AS performanceScore, v.potential_score AS potentialScore,
             v.performance_notes AS performanceNotes, v.potential_notes AS potentialNotes,
             v.review_period AS reviewPeriod, v.evaluated_at AS evaluatedAt,
             c.category_key AS categoryKey, c.category_name AS categoryName
      FROM evaluations v JOIN employees e ON e.id = v.employee_id
      JOIN classifications c ON c.evaluation_id = v.id
      ${employeeId ? "WHERE v.employee_id = ?" : ""}
      ORDER BY v.evaluated_at DESC
    `).all(...(employeeId ? [employeeId] : []));
    return response.json({ evaluations: rows });
  });

  app.post("/api/evaluations", requireRoles("admin", "hr"), (request, response) => {
    const { employeeId, performanceScore, potentialScore, reviewPeriod, performanceNotes = "", potentialNotes = "" } = request.body || {};
    if (!validText(employeeId, 100) || !Number.isInteger(performanceScore) || performanceScore < 1 || performanceScore > 3
      || !Number.isInteger(potentialScore) || potentialScore < 1 || potentialScore > 3
      || !validText(reviewPeriod, 50)
      || typeof performanceNotes !== "string" || performanceNotes.length > 2000
      || typeof potentialNotes !== "string" || potentialNotes.length > 2000) {
      return response.status(400).json({ error: "Provide an employee, review period, valid 1–3 ratings, and notes under 2,000 characters." });
    }
    if (!database.prepare("SELECT 1 FROM employees WHERE id = ?").get(employeeId)) {
      return response.status(404).json({ error: "Employee not found." });
    }

    const evaluationId = randomUUID();
    const classification = classify(performanceScore, potentialScore);
    const now = new Date().toISOString();
    const insertEvaluation = database.prepare(`
      INSERT INTO evaluations (id, employee_id, assessor_id, performance_score, potential_score, performance_notes, potential_notes, review_period, evaluated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertPotential = database.prepare(`
      INSERT INTO potential_assessments (id, evaluation_id, assessor_id, rating, evidence, assessed_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const insertClassification = database.prepare(`
      INSERT INTO classifications (id, evaluation_id, employee_id, performance_level, potential_level, category_key, category_name, classified_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    database.exec("BEGIN");
    try {
      insertEvaluation.run(evaluationId, employeeId, request.user.id, performanceScore, potentialScore, performanceNotes.trim(), potentialNotes.trim(), reviewPeriod.trim(), now);
      insertPotential.run(randomUUID(), evaluationId, request.user.id, potentialScore, potentialNotes.trim(), now);
      insertClassification.run(randomUUID(), evaluationId, employeeId, classification.performance, classification.potential, classification.key, classification.name, now);
      database.exec("COMMIT");
    } catch (error) {
      database.exec("ROLLBACK");
      throw error;
    }
    const evaluation = database.prepare(`
      SELECT v.id, v.employee_id AS employeeId, v.performance_score AS performanceScore,
             v.potential_score AS potentialScore, v.review_period AS reviewPeriod,
             v.evaluated_at AS evaluatedAt, c.category_key AS categoryKey, c.category_name AS categoryName
      FROM evaluations v JOIN classifications c ON c.evaluation_id = v.id WHERE v.id = ?
    `).get(evaluationId);
    return response.status(201).json({ evaluation });
  });

  app.get("/api/matrix", (request, response) => {
    const employeeId = request.user.role === "employee" ? request.user.employeeId : null;
    const employees = database.prepare(`
      ${employeeSelect}
      WHERE c.id IS NOT NULL ${employeeId ? "AND e.id = ?" : ""}
      ORDER BY e.last_name, e.first_name
    `).all(...(employeeId ? [employeeId] : []));
    return response.json({ employees });
  });

  app.get("/api/idps", (request, response) => {
    const employeeId = request.user.role === "employee" ? request.user.employeeId : null;
    const idps = database.prepare(`
      SELECT i.id, i.employee_id AS employeeId, e.first_name AS firstName, e.last_name AS lastName,
             e.job_title AS jobTitle, e.department, e.avatar_color AS avatarColor,
             i.title, i.focus_area AS focusArea, i.status,
             i.start_date AS startDate, i.target_date AS targetDate,
             COUNT(DISTINCT g.id) AS goalCount, COALESCE(AVG(g.progress), 0) AS progress
      FROM idps i JOIN employees e ON e.id = i.employee_id
      LEFT JOIN goals g ON g.idp_id = i.id
      ${employeeId ? "WHERE i.employee_id = ?" : ""}
      GROUP BY i.id ORDER BY i.target_date
    `).all(...(employeeId ? [employeeId] : []));
    return response.json({ idps });
  });

  app.get("/api/idps/:id", (request, response) => {
    const idp = database.prepare(`
      SELECT i.id, i.employee_id AS employeeId, e.first_name AS firstName, e.last_name AS lastName,
             e.job_title AS jobTitle, e.department, i.title, i.focus_area AS focusArea,
             i.status, i.start_date AS startDate, i.target_date AS targetDate
      FROM idps i JOIN employees e ON e.id = i.employee_id WHERE i.id = ?
    `).get(request.params.id);
    if (!idp) return response.status(404).json({ error: "Development plan not found." });
    if (!employeeAccess(request, response, idp.employeeId)) return;
    const goals = database.prepare(`
      SELECT g.id, g.title, g.description, g.horizon, g.due_date AS dueDate,
             g.status, g.progress, g.training_program_id AS trainingProgramId,
             t.title AS trainingTitle, t.format AS trainingFormat,
             s.name AS skillName
      FROM goals g
      LEFT JOIN training_programs t ON t.id = g.training_program_id
      LEFT JOIN skills s ON s.id = t.skill_id
      WHERE g.idp_id = ? ORDER BY g.due_date
    `).all(idp.id);
    const skills = database.prepare(`
      SELECT s.id, s.name, s.category, x.current_level AS currentLevel, x.target_level AS targetLevel
      FROM idp_skills x JOIN skills s ON s.id = x.skill_id WHERE x.idp_id = ?
    `).all(idp.id);
    return response.json({ idp, goals, skills });
  });

  app.post("/api/idps", requireRoles("admin", "hr"), (request, response) => {
    const { employeeId, title, focusArea, startDate, targetDate, shortTermGoal, longTermGoal } = request.body || {};
    if (!validText(employeeId, 100) || !validText(title, 150) || !validText(focusArea, 150)
      || !validDate(startDate) || !validDate(targetDate)
      || targetDate <= startDate
      || (shortTermGoal !== undefined && (typeof shortTermGoal !== "string" || shortTermGoal.trim().length > 180))
      || (longTermGoal !== undefined && (typeof longTermGoal !== "string" || longTermGoal.trim().length > 180))) {
      return response.status(400).json({ error: "Provide an employee, plan title, focus area, and a valid target date after the start date." });
    }
    if (!database.prepare("SELECT 1 FROM employees WHERE id = ?").get(employeeId)) {
      return response.status(404).json({ error: "Employee not found." });
    }
    const id = randomUUID();
    const focus = focusArea.toLowerCase();
    const skillId = focus.includes("lead") || focus.includes("coach") ? "skill-leadership"
      : focus.includes("data") || focus.includes("analytics") ? "skill-data"
        : focus.includes("discover") || focus.includes("product") ? "skill-design"
          : focus.includes("strateg") ? "skill-strategy"
            : focus.includes("influ") || focus.includes("communicat") ? "skill-influence"
              : "skill-delivery";
    const trainingId = focus.includes("lead") || focus.includes("coach") ? "training-coaching"
      : focus.includes("data") || focus.includes("analytics") ? "training-storytelling"
        : focus.includes("discover") || focus.includes("product") ? "training-discovery"
          : focus.includes("strateg") ? "training-strategy"
            : focus.includes("influ") || focus.includes("communicat") ? "training-influence"
              : null;
    const shortGoal = shortTermGoal?.trim() || `Complete a ${focusArea.trim().toLowerCase()} learning activity`;
    const longGoal = longTermGoal?.trim() || `Apply ${focusArea.trim().toLowerCase()} to a real project`;
    const shortDueDate = startDate < targetDate ? new Date(Math.min(Date.parse(`${targetDate}T00:00:00Z`), Date.parse(`${startDate}T00:00:00Z`) + 60 * 86400000)).toISOString().slice(0, 10) : targetDate;
    database.exec("BEGIN");
    try {
      database.prepare(`
        INSERT INTO idps (id, employee_id, owner_id, title, focus_area, start_date, target_date)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(id, employeeId, request.user.id, title.trim(), focusArea.trim(), startDate, targetDate);
      database.prepare(`
        INSERT INTO idp_skills (id, idp_id, skill_id, current_level, target_level)
        VALUES (?, ?, ?, 1, 3)
      `).run(randomUUID(), id, skillId);
      database.prepare(`
        INSERT INTO goals (id, idp_id, title, description, horizon, due_date, training_program_id)
        VALUES (?, ?, ?, ?, 'short-term', ?, ?), (?, ?, ?, ?, 'long-term', ?, NULL)
      `).run(randomUUID(), id, shortGoal, "Complete a learning activity and review the takeaways with a manager.", shortDueDate, trainingId, randomUUID(), id, longGoal, "Apply the new skill to a real project and reflect on the outcomes.", targetDate);
      database.exec("COMMIT");
    } catch (error) {
      database.exec("ROLLBACK");
      throw error;
    }
    return response.status(201).json({ idp: database.prepare("SELECT * FROM idps WHERE id = ?").get(id) });
  });

  app.patch("/api/goals/:id/progress", (request, response) => {
    const { progress, note = "" } = request.body || {};
    if (!Number.isInteger(progress) || progress < 0 || progress > 100 || typeof note !== "string" || note.length > 1000) {
      return response.status(400).json({ error: "Progress must be a whole number from 0 to 100 and notes must be under 1,000 characters." });
    }
    const goal = database.prepare(`
      SELECT g.id, g.idp_id AS idpId, i.employee_id AS employeeId
      FROM goals g JOIN idps i ON i.id = g.idp_id WHERE g.id = ?
    `).get(request.params.id);
    if (!goal) return response.status(404).json({ error: "Development goal not found." });
    if (!employeeAccess(request, response, goal.employeeId)) return;
    const status = progress === 100 ? "completed" : progress > 0 ? "in-progress" : "not-started";
    const now = new Date().toISOString();
    database.exec("BEGIN");
    try {
      database.prepare("UPDATE goals SET progress = ?, status = ? WHERE id = ?").run(progress, status, goal.id);
      database.prepare(`
        INSERT INTO progress_updates (id, goal_id, author_id, progress, note, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(randomUUID(), goal.id, request.user.id, progress, note.trim(), now);
      database.exec("COMMIT");
    } catch (error) {
      database.exec("ROLLBACK");
      throw error;
    }
    return response.json({ goal: database.prepare(`
      SELECT id, title, progress, status, due_date AS dueDate FROM goals WHERE id = ?
    `).get(goal.id) });
  });

  app.get("/api/training", (_request, response) => {
    const programs = database.prepare(`
      SELECT t.id, t.title, t.provider, t.format, t.duration_hours AS durationHours,
             s.name AS skillName, t.description
      FROM training_programs t LEFT JOIN skills s ON s.id = t.skill_id
      ORDER BY t.title
    `).all();
    return response.json({ programs });
  });

  app.use((error, _request, response, _next) => {
    console.error(error);
    if (response.headersSent) return;
    return response.status(500).json({ error: "An unexpected server error occurred." });
  });

  return app;
}
