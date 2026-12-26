import type { Metadata } from "next";
import { Suspense } from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "./login-form";

/** Shown only on the public demo (set NEXT_PUBLIC_DEMO_* in Vercel). */
function DemoHint() {
  const email = process.env.NEXT_PUBLIC_DEMO_EMAIL;
  const password = process.env.NEXT_PUBLIC_DEMO_PASSWORD;
  if (!email || !password) return null;
  return (
    <div className="mt-6 space-y-1 rounded-lg border border-border bg-muted/40 p-4 text-sm">
      <p className="font-semibold">حساب تجريبي</p>
      <p dir="ltr" className="text-end text-muted-foreground">
        {email} / {password}
      </p>
      <p className="text-muted-foreground">
        جرّب تدخل كلمة مرور غلط 5 مرات وشوف الحساب بيتقفل.
      </p>
    </div>
  );
}

export const metadata: Metadata = {
  title: "تسجيل الدخول",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>تسجيل الدخول</CardTitle>
          <CardDescription>أدخل بياناتك للوصول إلى حسابك.</CardDescription>
        </CardHeader>
        <Suspense>
          <LoginForm />
        </Suspense>
        <DemoHint />
      </Card>
    </main>
  );
}
