"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  FileCheck2,
  IndianRupee,
  LineChart,
  MessageSquareText,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with live React Query hooks.
 */
const PENDING_VERIFICATIONS = [
  {
    id: "DOC-2087",
    name: "Dr. Ashraful Alam",
    degree: "MBBS, FCPS (Medicine)",
    license: "BMDC-A-45219",
    department: "Internal Medicine",
    submittedAt: "2026-12-18",
    fee: 900,
  },
  {
    id: "DOC-2085",
    name: "Dr. Nusrat Jahan",
    degree: "MBBS, DDV (Dermatology)",
    license: "BMDC-D-31877",
    department: "Dermatology",
    submittedAt: "2026-12-17",
    fee: 750,
  },
  {
    id: "DOC-2083",
    name: "Dr. Imran Hossain",
    degree: "MBBS, MS (Orthopedic Surgery)",
    license: "BMDC-O-27405",
    department: "Orthopedics",
    submittedAt: "2026-12-16",
    fee: 1100,
  },
];

const ACTIVITY_FEED = [
  {
    id: "EV-1",
    icon: FileCheck2,
    title: "Dr. Farhana Rahman's licence was verified",
    description: "BMDC-C-19843 approved by Admin Rashed",
    time: "12 minutes ago",
  },
  {
    id: "EV-2",
    icon: CalendarDays,
    title: "New appointment booked",
    description: "APT-1042 · Nusrat Islam with Dr. Farhana Rahman",
    time: "38 minutes ago",
  },
  {
    id: "EV-3",
    icon: Wallet,
    title: "Payment captured via Stripe",
    description: "৳ 800 for appointment APT-1041",
    time: "1 hour ago",
  },
  {
    id: "EV-4",
    icon: UserRound,
    title: "New patient registration",
    description: "sabbir.rahman@gmail.com joined from Chattogram",
    time: "3 hours ago",
  },
  {
    id: "EV-5",
    icon: MessageSquareText,
    title: "Support ticket escalated",
    description: "TKT-331 — “Refund not received for cancelled visit”",
    time: "5 hours ago",
  },
];

const QUICK_LINKS = [
  {
    href: "/dashboard/admin/doctors",
    icon: ShieldCheck,
    title: "Doctor verification",
    description: "Review licences, degrees and BMDC numbers.",
  },
  {
    href: "/dashboard/admin/users",
    icon: Users,
    title: "User management",
    description: "Search accounts, suspend or reactivate users.",
  },
  {
    href: "/dashboard/admin/appointments",
    icon: CalendarDays,
    title: "Platform appointments",
    description: "Every booking across all departments.",
  },
  {
    href: "/dashboard/admin/departments",
    icon: Activity,
    title: "Departments",
    description: "Maintain the speciality catalogue.",
  },
  {
    href: "/dashboard/admin/clinics",
    icon: Building2,
    title: "Clinics",
    description: "Partner clinics, cities and contact details.",
  },
  {
    href: "/dashboard/admin/transactions",
    icon: Wallet,
    title: "Transactions",
    description: "Captured, pending and failed payments.",
  },
  {
    href: "/dashboard/admin/support",
    icon: MessageSquareText,
    title: "Support inbox",
    description: "Patient and doctor tickets awaiting reply.",
  },
  {
    href: "/dashboard/admin/analytics",
    icon: LineChart,
    title: "Analytics",
    description: "Revenue, volume and department insights.",
  },
];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type PendingVerification = (typeof PENDING_VERIFICATIONS)[number];

export default function AdminOverviewPage() {
  const [pending, setPending] = useState<PendingVerification[]>(
    PENDING_VERIFICATIONS
  );
  const [confirm, setConfirm] = useState<{
    doctor: PendingVerification;
    action: "approve" | "reject";
  } | null>(null);

  function handleConfirm() {
    if (!confirm) return;

    if (confirm.action === "approve") {
      toast.success(`${confirm.doctor.name} approved`, {
        description: `${confirm.doctor.license} is now a verified specialist.`,
      });
    } else {
      toast.error(`${confirm.doctor.name} rejected`, {
        description: "The applicant has been notified by email.",
      });
    }

    setPending((prev) => prev.filter((doc) => doc.id !== confirm.doctor.id));
    setConfirm(null);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin overview"
        description="Platform health, verification queue and everything that needs your attention today."
        actions={
          <Link
            href="/dashboard/admin/analytics"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
          >
            <LineChart className="size-4" />
            View analytics
          </Link>
        }
      />

      {/* Stat row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total users"
          value="1,284"
          hint="1,102 patients · 86 doctors · 96 admins"
          icon={Users}
          trend={{ value: "8.2% this month", direction: "up" }}
        />
        <StatCard
          label="Verified specialists"
          value="96"
          hint={`${pending.length} applications awaiting review`}
          icon={BadgeCheck}
          trend={{ value: "4 new this week", direction: "up" }}
        />
        <StatCard
          label="Appointments this month"
          value="412"
          hint="348 completed · 41 cancelled"
          icon={CalendarDays}
          trend={{ value: "12% vs last month", direction: "up" }}
        />
        <StatCard
          label="Revenue this month"
          value="৳ 3,86,400"
          hint="Net of ৳ 26,500 refunds"
          icon={IndianRupee}
          trend={{ value: "9.4% vs last month", direction: "up" }}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Pending verifications */}
        <section className="flex h-full flex-col rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-base font-extrabold text-foreground">
                Pending doctor verifications
              </h2>
              <p className="text-xs text-muted-foreground">
                Licence and degree checks before a specialist goes live
              </p>
            </div>
            <Link
              href="/dashboard/admin/doctors"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              Open queue
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="flex-1 divide-y divide-border">
            {pending.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-12 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <ShieldCheck className="size-6" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-foreground">
                  Queue is clear
                </h3>
                <p className="mt-1.5 max-w-sm text-xs leading-5 text-muted-foreground">
                  Every submitted application has been reviewed. New
                  verification requests will appear here.
                </p>
              </div>
            ) : (
              pending.map((doctor) => (
                <article
                  key={doctor.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-bold text-foreground">
                        {doctor.name}
                      </h3>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                        {doctor.department}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-muted-foreground">
                      {doctor.degree}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1 font-mono">
                        {doctor.license}
                      </span>
                      <span>Submitted {formatDate(doctor.submittedAt)}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setConfirm({ doctor, action: "approve" })
                      }
                    >
                      <BadgeCheck />
                      Approve
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => setConfirm({ doctor, action: "reject" })}
                    >
                      <XCircle />
                      Reject
                    </Button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        {/* Right rail */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground">
              Recent activity
            </h2>
            <ol className="mt-4 space-y-4">
              {ACTIVITY_FEED.map((event) => {
                const Icon = event.icon;

                return (
                  <li key={event.id} className="flex items-start gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold leading-5 text-foreground">
                        {event.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                        {event.description}
                      </span>
                      <span className="mt-1 block text-[11px] font-semibold text-primary">
                        {event.time}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground">
              Quick links
            </h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
              {QUICK_LINKS.map((link) => {
                const Icon = link.icon;

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group flex items-start gap-3 rounded-xl border border-transparent p-2.5 transition hover:border-border hover:bg-muted"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-foreground">
                          {link.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                          {link.description}
                        </span>
                      </span>
                      <ArrowRight className="ml-auto mt-1.5 size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
        title={
          confirm?.action === "approve"
            ? `Approve ${confirm.doctor.name}?`
            : `Reject ${confirm?.doctor.name ?? ""}'s application?`
        }
        description={
          confirm?.action === "approve"
            ? `${confirm.doctor.name} will become a verified specialist (${confirm.doctor.license}) and can start accepting appointments.`
            : "The applicant will be notified with your decision. They can re-apply with corrected documents."
        }
        confirmLabel={confirm?.action === "approve" ? "Approve" : "Reject"}
        destructive={confirm?.action === "reject"}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
