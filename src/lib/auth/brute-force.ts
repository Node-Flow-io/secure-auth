import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthMiddleware, isAPIError } from "better-auth/api";
import { loginSchema } from "@/lib/validations/auth";

/**
 * Account-level brute-force protection (complements per-IP rate limiting).
 *
 * - Counts failed sign-ins per normalized email, whether or not the account
 *   exists (no user enumeration).
 * - After MAX_FAILURES, locks the email with exponential backoff
 *   (15m, 30m, 1h ... capped at 24h).
 * - A successful sign-in clears the record.
 *
 * Trade-off: an attacker can temporarily lock a victim's account by
 * guessing wrong on purpose. Locks are time-boxed to limit that DoS.
 */
const MAX_FAILURES = 5;
const BASE_LOCK_MS = 15 * 60 * 1000;
const MAX_LOCK_MS = 24 * 60 * 60 * 1000;
const SIGN_IN_PATH = "/sign-in/email";

type LoginAttempt = {
  id: string;
  identifier: string;
  failures: number;
  lockCount: number;
  lockedUntil: Date | null;
  updatedAt: Date;
};

const MODEL = "loginAttempt";

export const bruteForceGuard = () =>
  ({
    id: "brute-force-guard",
    schema: {
      loginAttempt: {
        fields: {
          identifier: { type: "string", required: true, unique: true },
          failures: { type: "number", required: true, defaultValue: 0 },
          lockCount: { type: "number", required: true, defaultValue: 0 },
          lockedUntil: { type: "date", required: false },
          updatedAt: { type: "date", required: true },
        },
      },
    },
    hooks: {
      before: [
        {
          matcher: (ctx) => ctx.path === SIGN_IN_PATH,
          handler: createAuthMiddleware(async (ctx) => {
            // 1. Server-side validation: never trust the client.
            const parsed = loginSchema.safeParse(ctx.body);
            if (!parsed.success) {
              throw new APIError("BAD_REQUEST", {
                message: "بيانات الدخول غير صالحة",
                code: "INVALID_INPUT",
              });
            }

            // 2. Reject early while the account is locked.
            const record = await ctx.context.adapter.findOne<LoginAttempt>({
              model: MODEL,
              where: [{ field: "identifier", value: parsed.data.email }],
            });
            const lockedUntil = record?.lockedUntil
              ? new Date(record.lockedUntil).getTime()
              : 0;
            if (lockedUntil > Date.now()) {
              const retryAfter = Math.ceil((lockedUntil - Date.now()) / 1000);
              throw new APIError(
                "TOO_MANY_REQUESTS",
                {
                  message: "تم قفل الدخول مؤقتاً بسبب محاولات كثيرة فاشلة",
                  code: "ACCOUNT_LOCKED",
                  retryAfter,
                },
                { "Retry-After": String(retryAfter) },
              );
            }

            // Pass the normalized email on to Better Auth.
            return { context: { ...ctx, body: { ...ctx.body, email: parsed.data.email } } };
          }),
        },
      ],
      after: [
        {
          matcher: (ctx) => ctx.path === SIGN_IN_PATH,
          handler: createAuthMiddleware(async (ctx) => {
            const parsed = loginSchema.safeParse(ctx.body);
            if (!parsed.success) return;
            const identifier = parsed.data.email;
            const { adapter } = ctx.context;
            const returned = ctx.context.returned;

            const record = await adapter.findOne<LoginAttempt>({
              model: MODEL,
              where: [{ field: "identifier", value: identifier }],
            });

            // Success: wipe the counter.
            if (ctx.context.newSession) {
              if (record) {
                await adapter.delete({
                  model: MODEL,
                  where: [{ field: "identifier", value: identifier }],
                });
              }
              return;
            }

            // Only count real credential failures (not locks / bad input).
            if (!isAPIError(returned) || returned.statusCode !== 401) return;

            const now = new Date();
            const failures = (record?.failures ?? 0) + 1;

            if (failures >= MAX_FAILURES) {
              const lockCount = (record?.lockCount ?? 0) + 1;
              const lockMs = Math.min(BASE_LOCK_MS * 2 ** (lockCount - 1), MAX_LOCK_MS);
              const data = {
                failures: 0,
                lockCount,
                lockedUntil: new Date(now.getTime() + lockMs),
                updatedAt: now,
              };
              if (record) {
                await adapter.update({
                  model: MODEL,
                  where: [{ field: "identifier", value: identifier }],
                  update: data,
                });
              } else {
                await adapter.create({ model: MODEL, data: { identifier, ...data } });
              }
              return;
            }

            if (record) {
              await adapter.update({
                model: MODEL,
                where: [{ field: "identifier", value: identifier }],
                update: { failures, updatedAt: now },
              });
            } else {
              await adapter.create({
                model: MODEL,
                data: { identifier, failures, lockCount: 0, lockedUntil: null, updatedAt: now },
              });
            }
          }),
        },
      ],
    },
  }) satisfies BetterAuthPlugin;
