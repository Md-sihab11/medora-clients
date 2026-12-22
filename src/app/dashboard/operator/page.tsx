"use client";

import Link from "next/link";
import { ArrowRight, CalendarCheck2, CalendarClock, ClipboardList, FileText, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { useMyAppointments } from "@/lib/hooks/appointments";

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-BD", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}
function dayStart(value: Date) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

const QUICK_ACTIONS = [
  { href: "/dashboard/operator/schedule", icon: CalendarClock, title: "Manage availability", description: "Create or remove future appointment slots." },
  { href: "/dashboard/operator/prescriptions", icon: ClipboardList, title: "Write a prescription", description: "Create a prescription for a completed appointment." },
  { href: "/dashboard/operator/patients", icon: Users, title: "Patient queue", description: "Review appointments and update their status." },
  { href: "/dashboard/operator/tickets", icon: Users, title: "Support tickets", description: "Review your saved requests and administrator replies." },
];

export default function OperatorDashboardPage() {
  const appointmentsQuery = useMyAppointments();
  const appointments = appointmentsQuery.data ?? [];
  const today = dayStart(new Date());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const weekEnd = new Date(today);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const todaysAppointments = appointments
    .filter((item) => {
      const date = new Date(item.startAt);
      return date >= today && date < tomorrow;
    })
    .sort((a, b) => a.startAt.localeCompare(b.startAt));
  const upcomingThisWeek = appointments.filter((item) => {
    const date = new Date(item.startAt);
    return item.status === "BOOKED" && date >= today && date < weekEnd;
  });
  const completedThisMonth = appointments.filter((item) => {
    const date = new Date(item.startAt);
    return item.status === "COMPLETED" && date >= monthStart;
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Doctor dashboard"
        description="Your appointments and patient information are loaded from your authenticated Medora account."
        actions={
          <Link href="/dashboard/operator/schedule" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
            <CalendarClock className="size-4" /> Manage availability
          </Link>
        }
      />

      {appointmentsQuery.isLoading ? <p className="rounded-xl border border-border p-6 text-sm text-muted-foreground">Loading your appointments…</p>
      : appointmentsQuery.isError ? <p className="rounded-xl border border-destructive/30 p-6 text-sm text-destructive">{appointmentsQuery.error.message}</p>
      : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Today's appointments" value={todaysAppointments.length} hint="From your appointment records" icon={CalendarCheck2} />
            <StatCard label="Upcoming this week" value={upcomingThisWeek.length} hint="Booked appointments in the next 7 days" icon={CalendarClock} />
            <StatCard label="Completed this month" value={completedThisMonth.length} hint="Completed appointments since month start" icon={FileText} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <section className="rounded-2xl border border-border bg-card shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div>
                  <h2 className="text-base font-extrabold text-foreground">Today's appointments</h2>
                  <p className="text-xs text-muted-foreground">{todaysAppointments.length} records returned for today</p>
                </div>
                <Link href="/dashboard/operator/patients" className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">
                  Open queue <ArrowRight className="size-3.5" />
                </Link>
              </div>

              {todaysAppointments.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-muted-foreground">No appointments scheduled for today in the backend.</p>
              ) : (
                <div className="divide-y divide-border">
                  {todaysAppointments.map((appointment) => (
                    <article key={appointment.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm font-bold text-foreground">{appointment.patient?.name ?? "Patient name unavailable"}</h3>
                          <StatusBadge status={appointment.status} />
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {compactId(appointment.id)} · {formatDate(appointment.startAt)}
                        </p>
                        {appointment.reason ? <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{appointment.reason}</p> : null}
                      </div>
                      <Link href="/dashboard/operator/patients" className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-4 py-2 text-xs font-bold text-foreground hover:border-primary/40">
                        Manage <ArrowRight className="size-3.5" />
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground">Quick actions</h2>
              <ul className="mt-4 space-y-2">
                {QUICK_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  return <li key={action.href}>
                    <Link href={action.href} className="group flex items-start gap-3 rounded-xl border border-transparent p-3 transition hover:border-border hover:bg-muted">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-4" /></span>
                      <span className="min-w-0"><span className="block text-sm font-bold text-foreground">{action.title}</span><span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{action.description}</span></span>
                      <ArrowRight className="ml-auto mt-2 size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                    </Link>
                  </li>;
                })}
              </ul>
            </section>
          </div>
        </>
      )}

      <p className="text-xs text-muted-foreground">Doctor-specific revenue analytics and patient age/mode are not returned by the current doctor APIs, so they are not displayed here.</p>
    </div>
  );
}
