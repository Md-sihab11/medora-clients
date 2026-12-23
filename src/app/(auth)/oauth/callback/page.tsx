"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth, dashboardPathFor } from "@/lib/auth";

export default function GoogleOAuthCallbackPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (user) {
      const params = new URLSearchParams(window.location.search);
      const requestedRole = params.get("role");
      const mode = params.get("mode");
      if (mode === "signup" && requestedRole === "doctor" && user.role === "PATIENT") {
        router.replace("/profile?apply=1");
        return;
      }

      router.replace(dashboardPathFor(user.role));
      return;
    }

    router.replace("/login?oauth_error=failed");
  }, [isLoading, user, router]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-5">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Loader2 className="size-6 animate-spin" />
        </span>
        <div>
          <h1 className="text-lg font-bold text-foreground">Finishing your sign-in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Securely connecting your Medora account.
          </p>
        </div>
      </div>
    </main>
  );
}
