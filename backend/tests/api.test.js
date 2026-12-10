import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { createApp } from "../src/app.js";
import { openDatabase } from "../src/database.js";

const jwtSecret = "skillsphere-integration-test-secret-123";
let database;
let server;
let baseUrl;
let hrToken;
let employeeToken;

async function request(path, { token, method = "GET", body } = {}) {
  const response = await fetch(`${baseUrl}/api${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  return { status: response.status, data: await response.json() };
}

before(async () => {
  database = openDatabase({ path: ":memory:", demoPassword: "SkillSphere@123" });
  const app = createApp(database, { jwtSecret });
  server = createServer(app);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  const hr = await request("/auth/login", { method: "POST", body: { email: "hr@skillsphere.local", password: "SkillSphere@123" } });
  const employee = await request("/auth/login", { method: "POST", body: { email: "alex@skillsphere.local", password: "SkillSphere@123" } });
  hrToken = hr.data.token;
  employeeToken = employee.data.token;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  database?.close();
});

test("rejects invalid credentials and returns seeded dashboard and nine placements", async () => {
  const invalid = await request("/auth/login", { method: "POST", body: { email: "hr@skillsphere.local", password: "wrong" } });
  assert.equal(invalid.status, 401);

  const dashboard = await request("/dashboard", { token: hrToken });
  assert.equal(dashboard.status, 200);
  assert.equal(dashboard.data.totalEmployees, 9);
  assert.equal(dashboard.data.matrix.reduce((sum, item) => sum + item.count, 0), 9);

  const matrix = await request("/matrix", { token: hrToken });
  assert.equal(matrix.data.employees.length, 9);
  assert.equal(new Set(matrix.data.employees.map((person) => person.categoryKey)).size, 9);
});

test("limits employees to their own records and blocks assessment writes", async () => {
  const ownProfile = await request("/employees/emp-001", { token: employeeToken });
  assert.equal(ownProfile.status, 200);
  const otherProfile = await request("/employees/emp-002", { token: employeeToken });
  assert.equal(otherProfile.status, 403);

  const write = await request("/evaluations", {
    token: employeeToken,
    method: "POST",
    body: { employeeId: "emp-001", performanceScore: 3, potentialScore: 3, reviewPeriod: "Test" }
  });
  assert.equal(write.status, 403);
});

test("saves a new evaluation, updates placement, and validates scores", async () => {
  const invalid = await request("/evaluations", {
    token: hrToken,
    method: "POST",
    body: { employeeId: "emp-001", performanceScore: 4, potentialScore: 2, reviewPeriod: "Test" }
  });
  assert.equal(invalid.status, 400);

  const created = await request("/evaluations", {
    token: hrToken,
    method: "POST",
    body: { employeeId: "emp-001", performanceScore: 1, potentialScore: 3, reviewPeriod: "2027 H1", performanceNotes: "Focused support needed." }
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.evaluation.categoryKey, "low-high");

  const matrix = await request("/matrix", { token: hrToken });
  assert.equal(matrix.data.employees.find((person) => person.id === "emp-001").categoryKey, "low-high");
});

test("creates plans with goals and training, and records goal progress", async () => {
  const created = await request("/idps", {
    token: hrToken,
    method: "POST",
    body: {
      employeeId: "emp-003",
      title: "Grow coaching skills",
      focusArea: "Leadership & coaching",
      startDate: "2026-12-01",
      targetDate: "2027-06-01",
      shortTermGoal: "Complete a coaching workshop",
      longTermGoal: "Coach a peer through a project"
    }
  });
  assert.equal(created.status, 201);
  const detail = await request(`/idps/${created.data.idp.id}`, { token: hrToken });
  assert.equal(detail.data.goals.length, 2);
  assert.equal(detail.data.skills[0].name, "Leadership");
  assert.ok(detail.data.goals[0].trainingTitle);

  const updated = await request("/goals/goal-001/progress", {
    token: employeeToken,
    method: "PATCH",
    body: { progress: 100, note: "Completed the activity." }
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.goal.status, "completed");
  const ownPlan = await request("/idps/idp-001", { token: employeeToken });
  assert.equal(ownPlan.data.goals.find((goal) => goal.id === "goal-001").progress, 100);

  const defaultPlan = await request("/idps", {
    token: hrToken,
    method: "POST",
    body: {
      employeeId: "emp-004",
      title: "Grow data storytelling",
      focusArea: "Data literacy",
      startDate: "2026-12-01",
      targetDate: "2027-06-01",
      shortTermGoal: "",
      longTermGoal: ""
    }
  });
  assert.equal(defaultPlan.status, 201);
  const defaultDetail = await request(`/idps/${defaultPlan.data.idp.id}`, { token: hrToken });
  assert.equal(defaultDetail.data.goals.length, 2);
  assert.match(defaultDetail.data.goals[0].title, /data literacy learning activity/i);
});

test("creates employee profiles and reports duplicate identifiers as conflicts", async () => {
  const profile = {
    firstName: "Riley",
    lastName: "Park",
    email: "riley.park@skillsphere.local",
    jobTitle: "Program Coordinator",
    department: "Operations",
    hireDate: "2026-06-15"
  };
  const created = await request("/employees", { token: hrToken, method: "POST", body: profile });
  assert.equal(created.status, 201);
  assert.equal(created.data.employee.email, profile.email);

  const duplicate = await request("/employees", { token: hrToken, method: "POST", body: profile });
  assert.equal(duplicate.status, 409);

  const invalidDate = await request("/employees", {
    token: hrToken,
    method: "POST",
    body: { ...profile, email: "invalid-date@skillsphere.local", hireDate: "2026-02-31" }
  });
  assert.equal(invalidDate.status, 400);
});
