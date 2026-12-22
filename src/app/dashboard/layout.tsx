import { Suspense } from "react";
import {
  DashboardShell,
  DashboardSkeleton,
} from "@/components/dashboard/dashboard-shell";

/**
 * Every dashboard route renders inside the guarded shell. The shell reads the
 * session cookie and the pathname at runtime, so it streams behind Suspense —
 * required for prerendering under Cache Components.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
