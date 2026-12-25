import "server-only";
import Database from "better-sqlite3";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { bruteForceGuard } from "@/lib/auth/brute-force";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/validations/auth";

export const auth = betterAuth({
  // SQLite for local dev. Swap for PostgreSQL in production.
  database: new Database(process.env.DATABASE_PATH ?? "auth.db"),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN,
    maxPasswordLength: PASSWORD_MAX,
    // Public sign-up is closed; accounts are created by scripts/seed.ts.
    disableSignUp: process.env.ALLOW_SIGN_UP !== "true",
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh daily
  },

  // Per-IP rate limiting, stored in the DB so it survives restarts and
  // works across multiple server instances.
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60 * 60, max: 3 },
      "/request-password-reset": { window: 60 * 60, max: 3 },
    },
  },

  advanced: {
    ipAddress: {
      // Only trust these headers behind a proxy you control (Vercel, Nginx…).
      ipAddressHeaders: ["x-forwarded-for", "x-real-ip"],
    },
    useSecureCookies: process.env.NODE_ENV === "production",
  },

  // nextCookies must be the last plugin.
  plugins: [bruteForceGuard(), nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
