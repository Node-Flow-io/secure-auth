"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { loginSchema } from "@/lib/validations/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";

type FieldErrors = Partial<Record<"email" | "password", string>>;

/** Only allow same-site relative redirects (prevents open redirects). */
function safeRedirect(target: string | null) {
  return target && target.startsWith("/") && !target.startsWith("//") ? target : "/dashboard";
}

function lockMessage(retryAfter?: number) {
  if (!retryAfter) return "محاولات كثيرة. حاول مرة أخرى بعد قليل.";
  const minutes = Math.ceil(retryAfter / 60);
  return `تم قفل الدخول مؤقتاً بسبب محاولات فاشلة متكررة. حاول بعد ${minutes} دقيقة.`;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = loginSchema.safeParse({
      email: form.get("email"),
      password: form.get("password"),
      rememberMe: form.get("rememberMe") === "on",
    });

    if (!parsed.success) {
      const { fieldErrors: errors } = z.flattenError(parsed.error);
      setFieldErrors({ email: errors.email?.[0], password: errors.password?.[0] });
      setFormError(null);
      return;
    }

    setFieldErrors({});
    setFormError(null);

    startTransition(async () => {
      const { error } = await authClient.signIn.email(parsed.data);

      if (error) {
        if (error.status === 429) {
          const retryAfter = (error as { retryAfter?: number }).retryAfter;
          setFormError(lockMessage(retryAfter));
        } else {
          // Same message for wrong email OR wrong password: no user enumeration.
          setFormError("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
        }
        return;
      }

      router.replace(safeRedirect(searchParams.get("next")));
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {formError ? <Alert>{formError}</Alert> : null}

      <FormField
        id="email"
        name="email"
        type="email"
        label="البريد الإلكتروني"
        autoComplete="email"
        inputMode="email"
        dir="ltr"
        placeholder="name@example.com"
        maxLength={254}
        error={fieldErrors.email}
        disabled={isPending}
        required
      />

      <FormField
        id="password"
        name="password"
        type="password"
        label="كلمة المرور"
        autoComplete="current-password"
        dir="ltr"
        maxLength={128}
        error={fieldErrors.password}
        disabled={isPending}
        required
      />

      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <input type="checkbox" name="rememberMe" className="size-4 accent-primary" />
        تذكرني على هذا الجهاز
      </label>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "جارٍ تسجيل الدخول…" : "تسجيل الدخول"}
      </Button>
    </form>
  );
}
