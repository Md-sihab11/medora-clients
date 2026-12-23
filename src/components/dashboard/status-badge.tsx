import { cn } from "cn";

type StatusTone = "emerald" | "amber" | "rose" | "sky" | "slate";

const TONES: Record<StatusTone, string> = {
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-400/20",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-400/20",
  rose: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-400/20",
  sky: "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-400 dark:ring-sky-400/20",
  slate: "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/20",
};

const DOT_TONES: Record<StatusTone, string> = {
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  sky: "bg-sky-500",
  slate: "bg-slate-400",
};

/** Single source of truth for every status pill in the app. */
export const STATUS_MAP: Record<string, { label: string; tone: StatusTone }> = {
  // Appointments
  BOOKED: { label: "Confirmed", tone: "amber" },
  NOT_MARKED: { label: "Not checked in", tone: "slate" },
  COMPLETED: { label: "Completed", tone: "emerald" },
  CANCELLED: { label: "Cancelled", tone: "rose" },
  // Payments
  NOT_INTEGRATED: { label: "Not integrated", tone: "slate" },
  PENDING: { label: "Payment pending", tone: "amber" },
  PAID: { label: "Paid", tone: "emerald" },
  FAILED: { label: "Payment failed", tone: "rose" },
  // Doctor verification
  PENDING_REVIEW: { label: "Pending review", tone: "amber" },
  APPROVED: { label: "Verified", tone: "emerald" },
  REJECTED: { label: "Rejected", tone: "rose" },
  // Accounts
  ACTIVE: { label: "Active", tone: "emerald" },
  SUSPENDED: { label: "Suspended", tone: "rose" },
  // Support tickets
  OPEN: { label: "Open", tone: "sky" },
  IN_PROGRESS: { label: "In progress", tone: "amber" },
  RESOLVED: { label: "Resolved", tone: "emerald" },
  CLOSED: { label: "Closed", tone: "slate" },
  // Slots
  AVAILABLE: { label: "Available", tone: "emerald" },
};

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: string;
  label?: string;
  className?: string;
}) {
  const entry = STATUS_MAP[status] ?? { label: status, tone: "slate" as StatusTone };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset",
        TONES[entry.tone],
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", DOT_TONES[entry.tone])} aria-hidden="true" />
      {label ?? entry.label}
    </span>
  );
}
