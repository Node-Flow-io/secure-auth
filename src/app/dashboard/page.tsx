import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SignOutButton } from "./sign-out-button";

async function Welcome() {
  // The proxy only does an optimistic cookie check; this is the real check.
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?next=/dashboard");

  return (
    <>
      <CardHeader>
        <CardTitle>أهلاً {session.user.name}</CardTitle>
        <CardDescription dir="ltr" className="text-end">
          {session.user.email}
        </CardDescription>
      </CardHeader>
      <SignOutButton />
    </>
  );
}

export default function DashboardPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <Suspense fallback={<p className="text-muted-foreground">جارٍ التحميل…</p>}>
          <Welcome />
        </Suspense>
      </Card>
    </main>
  );
}
