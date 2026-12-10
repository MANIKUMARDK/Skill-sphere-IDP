import jwt from "jsonwebtoken";

export function createAuthMiddleware(database, jwtSecret) {
  return function authenticate(request, response, next) {
    const authorization = request.get("authorization") || "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";

    if (!token) {
      return response.status(401).json({ error: "Sign in to continue." });
    }

    let payload;
    try {
      payload = jwt.verify(token, jwtSecret);
    } catch {
      return response.status(401).json({ error: "Your session is invalid or has expired." });
    }

    const user = database.prepare(`
        SELECT u.id, u.email, u.full_name AS fullName, u.employee_id AS employeeId,
               r.name AS role
        FROM users u
        JOIN roles r ON r.id = u.role_id
        WHERE u.id = ? AND u.is_active = 1
    `).get(payload.sub);

    if (!user) {
      return response.status(401).json({ error: "This account is unavailable." });
    }

    request.user = user;
    return next();
  };
}

export function requireRoles(...roles) {
  return function authorize(request, response, next) {
    if (!roles.includes(request.user.role)) {
      return response.status(403).json({ error: "You do not have permission to perform this action." });
    }
    return next();
  };
}

export function canAccessEmployee(user, employeeId) {
  return user.role !== "employee" || user.employeeId === employeeId;
}
