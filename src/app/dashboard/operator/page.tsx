"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  FileText,
  MapPin,
  Video,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";

type AppointmentMode = "VIDEO" | "IN_PERSON";

type ScheduleEntry = {
  id: string;
  patientName: string;
  age: number;
  time: string;
  mode: AppointmentMode;
  status: "BOOKED" | "COMPLETED" | "CANCELLED";
};

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces patient names with data from the appointments API.
 */
const TODAY_SCHEDULE: ScheduleEntry[] = [
  {
    id: "APT-1051",
    patientName: "Nusrat Jahan",
    age: 26,
    time: "10:30 AM",
    mode: "VIDEO",
    status: "BOOKED",
  },
  {
    id: "APT-1052",
    patientName: "Rafiqul Islam",
    age: 54,
    time: "11:15 AM",
    mode: "IN_PERSON",
    status: "BOOKED",
  },
  {
    id: "APT-1047",
    patientName: "Sadia Afrin",
    age: 31,
    time: "12:00 PM",
    mode: "VIDEO",
    status: "BOOKED",
  },
  {
    id: "APT-1039",
    patientName: "Mahmudul Hasan",
    age: 45,
    time: "04:00 PM",
    mode: "IN_PERSON",
    status: "COMPLETED",
  },
  {
    id: "APT-1036",
    patientName: "Farhana Akter",
    age: 38,
    time: "05:15 PM",
    mode: "VIDEO",
    status: "COMPLETED",
  },
  {
    id: "APT-1034",
    patientName: "Shakil Rahman",
    age: 62,
    time: "06:00 PM",
    mode: "IN_PERSON",
    status: "CANCELLED",
  },
];

const QUICK_ACTIONS = [
  {
    href: "/dashboard/operator/schedule",
    icon: CalendarClock,
    title: "Manage schedule",
    description: "Add weekly slots and publish availability for booking.",
  },
  {
    href: "/dashboard/operator/prescriptions",
    icon: ClipboardList,
    title: "Write a prescription",
    description: "Issue a digital prescription and send it to the patient.",
  },
  {
    href: "/dashboard/operator/analytics",
    icon: BarChart3,
    title: "View analytics",
    description: "Revenue, completion rate and department performance.",
  },
];

export default function OperatorDashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Good morning, Dr. Farhana"
        description="Here is your clinic schedule and earnings snapshot for Tuesday, 22 December 2026."
        actions={
          <>
            <Link
              href="/dashboard/operator/schedule"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-bold text-foreground transition hover:border-primary/40"
            >
              <CalendarClock className="size-4" />
              Manage schedule
            </Link>
            <Link
              href="/dashboard/operator/prescriptions"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
            >
              <ClipboardList className="size-4" />
              New prescription
            </Link>
          </>
        }
      />

      {/* Stat row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Today's appointments"
          value={6}
          hint="Next: 10:30 AM — Nusrat Jahan"
          icon={CalendarCheck2}
        />
        <StatCard
          label="Upcoming this week"
          value={14}
          hint="Across 5 working days"
          icon={CalendarDays}
        />
        <StatCard
          label="Completed this month"
          value={48}
          hint="December 2026 · 4 cancelled"
          icon={FileText}
        />
        <StatCard
          label="Earnings this month"
          value="৳ 38,400"
          hint="From 48 completed consultations"
          icon={Wallet}
          trend={{ value: "14% vs November", direction: "up" }}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Today's schedule */}
        <section className="rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-base font-extrabold text-foreground">
                Today&apos;s schedule
              </h2>
              <p className="text-xs text-muted-foreground">
                6 consultations · 3 video, 3 in-person
              </p>
            </div>
            <Link
              href="/dashboard/operator/patients"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              Open queue
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-border">
            {TODAY_SCHEDULE.map((entry) => (
              <article
                key={entry.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-bold text-foreground">
                      {entry.patientName}
                    </h3>
                    <StatusBadge status={entry.status} />
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-semibold">{entry.id}</span>
                    <span>{entry.age} years</span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3.5" />
                      {entry.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {entry.mode === "VIDEO" ? (
                        <Video className="size-3.5" />
                      ) : (
                        <MapPin className="size-3.5" />
                      )}
                      {entry.mode === "VIDEO" ? "Video call" : "In-person"}
                    </span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {entry.status === "BOOKED" && entry.mode === "VIDEO" ? (
                    <button
                      type="button"
                      className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition hover:bg-primary/90"
                    >
                      Start call
                    </button>
                  ) : null}
                  <Link
                    href="/dashboard/operator/patients"
                    className="rounded-full border border-border px-4 py-2 text-xs font-bold text-foreground transition hover:border-primary/40"
                  >
                    Manage
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Right rail */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <CalendarCheck2 className="size-5" />
            </span>
            <h2 className="mt-4 text-base font-extrabold text-foreground">
              3 slots still open today
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
              Publishing fresh evening slots usually fills them within a day —
              patients see your availability the moment you save it.
            </p>
            <Link
              href="/dashboard/operator/schedule"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
            >
              Add availability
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
    </div>
  );
}
