import { config } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { openDatabase } from "./database.js";

const backendDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: resolve(backendDirectory, ".env") });

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
  throw new Error("Set JWT_SECRET to at least 24 characters in backend/.env before starting the API.");
}

const database = openDatabase();
const app = createApp(database, {
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "8h",
  frontendOrigin: process.env.FRONTEND_ORIGIN || "http://localhost:5173"
});
const port = Number(process.env.PORT) || 4000;

const server = app.listen(port, "127.0.0.1", () => {
  console.log(`SkillSphere API listening on http://localhost:${port}`);
});

function shutDown() {
  server.close(() => {
    database.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutDown);
process.on("SIGTERM", shutDown);
