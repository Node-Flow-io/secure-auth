import { z } from "zod";

/**
 * Single source of truth for login input rules.
 * Used by the client form (instant feedback) AND the server hook
 * (never trust the client).
 */
export const emailSchema = z
  .string({ error: "البريد الإلكتروني مطلوب" })
  .trim()
  .toLowerCase()
  .min(1, { error: "البريد الإلكتروني مطلوب" })
  .max(254, { error: "البريد الإلكتروني طويل جداً" })
  .pipe(z.email({ error: "صيغة البريد الإلكتروني غير صحيحة" }));

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: "كلمة المرور مطلوبة" })
    .min(1, { error: "كلمة المرور مطلوبة" })
    // Upper bound blocks hash-DoS with huge payloads.
    .max(PASSWORD_MAX, { error: "كلمة المرور طويلة جداً" }),
  rememberMe: z.boolean().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
