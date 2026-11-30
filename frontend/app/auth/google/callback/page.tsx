"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { refreshSession } from "@/lib/api";

/**
 * The backend redirects here after Google sign-in (it only set the refresh cookie),
 * so we exchange that cookie for an access token.
 */
export default function GoogleCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    refreshSession().then((ok) => router.replace(ok ? "/cabinet" : "/auth/login"));
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
      Входимо через Google…
    </main>
  );
}
