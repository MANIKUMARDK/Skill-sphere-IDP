import { mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import { DatabaseSync } from "node:sqlite";

const backendDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repositoryDirectory = resolve(backendDirectory, "..");

export function openDatabase({ path = process.env.DATABASE_PATH, demoPassword = process.env.DEMO_PASSWORD || "SkillSphere@123" } = {}) {
  const databasePath = path === ":memory:" ? path : path
    ? resolve(backendDirectory, path)
    : resolve(backendDirectory, "data", "skillsphere.sqlite");
  mkdirSync(dirname(databasePath), { recursive: true });

  const database = new DatabaseSync(databasePath);
  database.exec(readFileSync(resolve(repositoryDirectory, "database", "schema.sql"), "utf8"));
  database.exec("PRAGMA foreign_keys = ON");

  const roleCount = database.prepare("SELECT COUNT(*) AS count FROM roles").get().count;
  if (roleCount === 0) {
    const seedSql = readFileSync(resolve(repositoryDirectory, "database", "sample-data.sql"), "utf8");
    const passwordHash = bcrypt.hashSync(demoPassword, 10);
    database.exec("BEGIN");
    try {
      database.exec(seedSql.replaceAll("__DEMO_PASSWORD_HASH__", passwordHash));
      database.exec("COMMIT");
    } catch (error) {
      database.exec("ROLLBACK");
      database.close();
      throw error;
    }
  }

  return database;
}
