"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  Clock3,
  CreditCard,
  FileText,
  MapPin,
  MessageCircleHeart,
  Pill,
  Search,
  Sparkles,
  Stethoscope,
  Video,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with live React Query hooks.
 */
const SAMPLE_APPOINTMENTS = [
  {
    id: "APT-1042",
    doctorName: "Dr. Farhana Rahman",
    department: "Cardiology",
    date: "2026-12-26",
    time: "10:30 AM",
    mode: "VIDEO",
    status: "BOOKED",
    fee: 800,
    clinic: "Medora Heart Centre, Dhanmondi",
  },
  {
    id: "APT-1039",
    doctorName: "Dr. Kamrul Hasan",
    department: "Neurology",
    date: "2026-12-30",
    time: "04:15 PM",
    mode: "IN_PERSON",
    status: "BOOKED",
    fee: 1000,
    clinic: "City Brain Clinic, Gulshan",
  },
  {
    id: "APT-1021",
    doctorName: "Dr. Sneha Das",
    department: "Pediatrics",
    date: "2026-12-12",
    time: "11:00 AM",
    mode: "VIDEO",
    status: "COMPLETED",
    fee: 600,
    clinic: "Online consultation",
  },
];

const QUICK_ACTIONS = [
  {
    href: "/doctors",
    icon: Search,
    title: "Find a specialist",
    description: "Filter verified doctors by department, city and fee.",
  },
  {
    href: "/ai-assistant",
    icon: Sparkles,
    title: "Describe your symptoms",
    description: "Get a department recommendation in under a minute.",
  },
  {
    href: "/dashboard/patient/payments",
    icon: CreditCard,
    title: "Download receipts",
    description: "Every payment, invoice and refund in one place.",
  },
  {
    href: "/dashboard/patient/tickets",
    icon: MessageCircleHeart,
    title: "Contact support",
    description: "Open a ticket — our team replies within 24 hours.",
  },
];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function PatientDashboardPage() {
  const upcoming = SAMPLE_APPOINTMENTS.filter((apt) => apt.status === "BOOKED");
  const completed = SAMPLE_APPOINTMENTS.filter(
    (apt) => apt.status === "COMPLETED"
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="Good morning, Nusrat"
        description="Here is what your care calendar looks like this week."
        actions={
          <>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-bold text-foreground transition hover:border-primary/40"
            >
              <Stethoscope className="size-4" />
              Find a specialist
            </Link>
            <Link
              href="/ai-assistant"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
            >
              <Sparkles className="size-4" />
              AI Health Assistant
            </Link>
          </>
        }
      />

      {/* Stat row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Upcoming visits"
          value={upcoming.length}
          hint="Next: 26 Dec, 10:30 AM"
          icon={CalendarCheck2}
        />
        <StatCard
          label="Completed"
          value={completed.length + 4}
          hint="Consultations on record"
          icon={FileText}
        />
        <StatCard
          label="Prescriptions"
          value={3}
          hint="2 active, 1 archived"
          icon={Pill}
        />
        <StatCard
          label="Spent this year"
          value="৳ 7,400"
          hint="Across 9 appointments"
          icon={CreditCard}
          trend={{ value: "12% less than last year", direction: "down" }}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Appointments */}
        <section className="rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-base font-extrabold text-foreground">
                Your appointments
              </h2>
              <p className="text-xs text-muted-foreground">
                Booked consultations and their latest status
              </p>
            </div>
            <Link
              href="/dashboard/patient/appointments"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              View all
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-border">
            {SAMPLE_APPOINTMENTS.map((appointment) => (
              <article
                key={appointment.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-bold text-foreground">
                      {appointment.doctorName}
                    </h3>
                    <StatusBadge status={appointment.status} />
                  </div>
                  <p className="mt-1 text-xs font-semibold text-primary">
                    {appointment.department}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3.5" />
                      {formatDate(appointment.date)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="size-3.5" />
                      {appointment.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {appointment.mode === "VIDEO" ? (
                        <Video className="size-3.5" />
                      ) : (
                        <MapPin className="size-3.5" />
                      )}
                      {appointment.mode === "VIDEO"
                        ? "Video call"
                        : appointment.clinic}
                    </span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-extrabold text-foreground">
                    ৳ {appointment.fee.toLocaleString()}
                  </span>
                  {appointment.status === "BOOKED" ? (
                    <Link
                      href="/dashboard/patient/appointments"
                      className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition hover:bg-primary/90"
                    >
                      Manage
                    </Link>
                  ) : (
                    <Link
                      href="/dashboard/patient/payments"
                      className="rounded-full border border-border px-4 py-2 text-xs font-bold text-foreground transition hover:border-primary/40"
                    >
                      Receipt
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Right rail */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Sparkles className="size-5" />
            </span>
            <h2 className="mt-4 text-base font-extrabold text-foreground">
              Not sure which specialist?
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
              Describe your symptoms in plain language — the assistant suggests
              a department and lists doctors who treat it.
            </p>
            <Link
              href="/ai-assistant"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
            >
              Start a consultation
              <ArrowRight className="size-4" />
            </Link>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground">
              Quick actions
            </h2>
            <ul className="mt-4 space-y-2">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;

                return (
                  <li key={action.href}>
                    <Link
                      href={action.href}
                      className="group flex items-start gap-3 rounded-xl border border-transparent p-3 transition hover:border-border hover:bg-muted"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-foreground">
                          {action.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                          {action.description}
                        </span>
                      </span>
                      <ArrowRight className="ml-auto mt-2 size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

      {/* Empty-state preview for a brand new account */}
      <section>
        <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-muted-foreground">
          First visit?
        </h2>
        <EmptyState
          icon={Stethoscope}
          title="No prescriptions yet"
          description="Once a consultation is completed, the specialist's prescription and instructions appear here — downloadable and permanently attached to your record."
          action={{ label: "Browse specialists", href: "/doctors" }}
        />
      </section>
    </div>
  );
}
