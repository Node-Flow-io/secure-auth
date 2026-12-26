import { getMigrations } from "better-auth/db/migration";
import { auth } from "../src/lib/auth";

const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(auth.options);
if (!toBeCreated.length && !toBeAdded.length) {
  console.log("Database is up to date.");
} else {
  await runMigrations();
  console.log("Migrated:", [...toBeCreated, ...toBeAdded].map((t) => t.table).join(", "));
}
process.exit(0);
