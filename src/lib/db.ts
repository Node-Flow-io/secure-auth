import Database from "better-sqlite3";
import { Pool } from "pg";

/**
 * PostgreSQL when DATABASE_URL is set (production, e.g. Neon on Vercel),
 * otherwise a local SQLite file for development.
 */
export function createDatabase() {
  const url = process.env.DATABASE_URL;
  if (url) {
    return new Pool({ connectionString: url, max: 5 });
  }
  return new Database(process.env.DATABASE_PATH ?? "auth.db");
}
