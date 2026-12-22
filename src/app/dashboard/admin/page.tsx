"use client";

import Link from "next/link";
import { Activity, ArrowRight, CalendarDays, ShieldCheck, Users, Wallet } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { useAdminAppointments, useAdminUsers, useOperatorAnalytics, usePendingDoctors } from "@/lib/hooks/admin";
import { useDoctors } from "@/lib/hooks/doctors";
import { useDepartments } from "@/lib/hooks/admin";

function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}
function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

const QUICK_LINKS = [
  { href: "/dashboard/admin/doctors", title: "Doctor verification", description: "Review pending doctor applications." },
  { href: "/dashboard/admin/users", title: "User management", description: "Manage real patient, doctor and admin accounts." },
  { href: "/dashboard/admin/appointments", title: "Appointments", description: "View bookings returned by the API." },
  { href: "/dashboard/admin/transactions", title: "Transactions", description: "Inspect real payment records." },
];

export default function AdminOverviewPage() {
  const analytics = useOperatorAnalytics({ period: "30d" });
  const pending = usePendingDoctors();
  const appointments = useAdminAppointments({ page: 1, limit: 8 });
  const users = useAdminUsers({ page: 1, limit: 100 });
  const doctors = useDoctors({ limit: 50 });
  const departments = useDepartments();

  const userName = new Map((users.data?.items ?? []).map((item) => [item.id, item.name]));
  const doctorById = new Map((doctors.data?.items ?? []).map((item) => [item.id, item]));
  const departmentName = new Map((departments.data ?? []).map((item) => [item.id, item.name]));

  return (
    <div className="space-y-6">
      <PageHeader title="Admin overview" description="Live platform summary from Medora backend APIs. No demo metrics or fabricated activity records are shown." />
      {analytics.isLoading ? <p className="rounded-xl border border-border p-6 text-sm text-muted-foreground">Loading platform metrics…</p>
      : analytics.isError ? <p className="rounded-xl border border-destructive/30 p-6 text-sm text-destructive">{analytics.error.message}</p>
      : analytics.data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Appointments (30 days)" value={analytics.data.overview.totalAppointments.toLocaleString()} icon={CalendarDays} />
          <StatCard label="Patients" value={analytics.data.overview.totalPatients.toLocaleString()} icon={Users} />
          <StatCard label="Approved doctors" value={analytics.data.overview.approvedDoctors.toLocaleString()} icon={ShieldCheck} />
          <StatCard label="Gross paid (30 days)" value={new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(analytics.data.revenue.total)} icon={Wallet} />
        </div>
      ) : null}

      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-bold">Pending doctor applications</h2><p className="mt-1 text-xs text-muted-foreground">Loaded from GET /api/admin/doctors/pending.</p></div>
          <Link href="/dashboard/admin/doctors" className={buttonVariants({ variant: "outline", size: "sm" })}>Review applications <ArrowRight /></Link>
        </div>
        {pending.isLoading ? <p className="py-6 text-sm text-muted-foreground">Loading applications…</p>
        : pending.isError ? <p className="py-6 text-sm text-destructive">{pending.error.message}</p>
        : (pending.data ?? []).length === 0 ? <p className="py-6 text-sm text-muted-foreground">No pending doctor applications.</p>
        : <div className="mt-4 divide-y divide-border">
          {(pending.data ?? []).slice(0, 5).map((application) => <div key={application.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div><p className="text-sm font-semibold">{application.name ?? "Name unavailable"}</p><p className="text-xs text-muted-foreground">{departmentName.get(application.departmentId) ?? "Department unavailable"} · {application.licenseNumber}</p></div>
            <StatusBadge status={application.verificationStatus} />
          </div>)}
        </div>}
      </section>

      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-bold">Recent appointments</h2><p className="mt-1 text-xs text-muted-foreground">Latest records returned by the admin API.</p></div>
          <Link href="/dashboard/admin/appointments" className={buttonVariants({ variant: "outline", size: "sm" })}>View all <ArrowRight /></Link>
        </div>
        {appointments.isLoading ? <p className="py-6 text-sm text-muted-foreground">Loading appointments…</p>
        : appointments.isError ? <p className="py-6 text-sm text-destructive">{appointments.error.message}</p>
        : (appointments.data?.items ?? []).length === 0 ? <p className="py-6 text-sm text-muted-foreground">No appointments have been returned by the backend.</p>
        : <div className="mt-4 divide-y divide-border">
          {(appointments.data?.items ?? []).slice(0, 8).map((appointment) => <div key={appointment.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div><p className="font-mono text-xs font-bold text-primary">{compactId(appointment.id)}</p><p className="mt-1 text-sm">{userName.get(appointment.patientId) ?? compactId(appointment.patientId)} with {doctorById.get(appointment.doctorId)?.name ?? compactId(appointment.doctorId)}</p><p className="text-xs text-muted-foreground">{formatDate(appointment.startAt)}</p></div>
            <div className="flex gap-2"><StatusBadge status={appointment.paymentStatus} /><StatusBadge status={appointment.status} /></div>
          </div>)}
        </div>}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_LINKS.map((item) => <Link key={item.href} href={item.href} className="group rounded-2xl border border-border bg-card p-5 transition hover:border-primary/30 hover:shadow-sm">
          <div className="flex items-center justify-between gap-3"><h3 className="font-bold">{item.title}</h3><ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-1" /></div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.description}</p>
        </Link>)}
      </section>

      <p className="text-xs text-muted-foreground inline-flex items-center gap-2"><Activity className="size-3.5" /> The backend does not currently expose an audit-activity feed, so no simulated activity log is displayed.</p>
    </div>
  );
}
