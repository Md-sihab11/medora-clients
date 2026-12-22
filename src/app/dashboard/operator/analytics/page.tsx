"use client";

import { useMemo, useState } from "react";
import { CalendarCheck2, CalendarClock, CheckCircle2, XCircle } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMyAppointments } from "@/lib/hooks/appointments";

type Period = "7d" | "30d" | "90d" | "all";
const PERIODS: Record<Period, string> = { "7d": "Last 7 days", "30d": "Last 30 days", "90d": "Last 90 days", all: "All records" };
function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}
function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" });
}

export default function OperatorAnalyticsPage() {
  const [period, setPeriod] = useState<Period>("30d");
  const appointmentsQuery = useMyAppointments();
  const allAppointments = appointmentsQuery.data ?? [];
  const now = new Date();
  const cutoff = new Date(now);
  if (period === "7d") cutoff.setDate(cutoff.getDate() - 7);
  if (period === "30d") cutoff.setDate(cutoff.getDate() - 30);
  if (period === "90d") cutoff.setDate(cutoff.getDate() - 90);

  const appointments = useMemo(() => {
    if (period === "all") return allAppointments;
    return allAppointments.filter((item) => new Date(item.createdAt) >= cutoff);
  }, [allAppointments, period, cutoff.toISOString()]);

  const booked = appointments.filter((item) => item.status === "BOOKED").length;
  const completed = appointments.filter((item) => item.status === "COMPLETED").length;
  const cancelled = appointments.filter((item) => item.status === "CANCELLED").length;

  const byDay = useMemo(() => {
    const grouped = new Map<string, number>();
    for (const item of appointments) {
      const date = formatDate(item.startAt);
      grouped.set(date, (grouped.get(date) ?? 0) + 1);
    }
    return [...grouped.entries()].sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime()).slice(-14);
  }, [appointments]);

  return (
    <div className="space-y-6">
      <PageHeader title="My appointment analytics" description="These totals are calculated only from appointment records returned for your doctor account. Revenue analytics are not available through the current doctor API." />
      <div className="flex justify-end">
        <Select value={period} onValueChange={(value) => setPeriod(value as Period)}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>{Object.entries(PERIODS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {appointmentsQuery.isLoading ? <p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading your appointment records…</p>
      : appointmentsQuery.isError ? <p className="rounded-xl border border-destructive/30 p-8 text-center text-sm text-destructive">{appointmentsQuery.error.message}</p>
      : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Appointments" value={appointments.length} hint={PERIODS[period]} icon={CalendarCheck2} />
            <StatCard label="Booked" value={booked} hint="Currently booked" icon={CalendarClock} />
            <StatCard label="Completed" value={completed} hint="Marked completed" icon={CheckCircle2} />
            <StatCard label="Cancelled" value={cancelled} hint="Cancelled appointments" icon={XCircle} />
          </div>

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-bold text-foreground">Appointments by date</h2>
            <p className="mt-1 text-xs text-muted-foreground">Grouped using the actual appointment start dates returned by the API.</p>
            {byDay.length === 0 ? <p className="mt-6 text-sm text-muted-foreground">No appointment data in this period.</p> : (
              <div className="mt-5 space-y-3">
                {byDay.map(([date, count]) => {
                  const maximum = Math.max(1, ...byDay.map((entry) => entry[1]));
                  return <div key={date} className="grid grid-cols-[115px_1fr_36px] items-center gap-3 text-xs">
                    <span className="text-muted-foreground">{date}</span>
                    <span className="h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${(count / maximum) * 100}%` }} /></span>
                    <span className="text-right font-bold tabular-nums">{count}</span>
                  </div>;
                })}
              </div>
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="border-b border-border px-5 py-4"><h2 className="font-bold">Appointments in selected period</h2></div>
            {appointments.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No appointments in this period.</p> : (
              <div className="divide-y divide-border">
                {[...appointments].sort((a, b) => b.startAt.localeCompare(a.startAt)).slice(0, 20).map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <div><p className="text-sm font-semibold">{item.patient?.name ?? "Patient name unavailable"}</p><p className="mt-1 text-xs text-muted-foreground">{compactId(item.id)} · {formatDate(item.startAt)}</p></div>
                  <div className="flex gap-2"><StatusBadge status={item.paymentStatus} /><StatusBadge status={item.status} /></div>
                </div>)}
              </div>
            )}
          </section>
        </>
      )}
      <p className="text-xs text-muted-foreground">The backend analytics endpoint is Admin-only. This doctor view uses only your own appointment records and does not show invented revenue, platform metrics or review rankings.</p>
    </div>
  );
}
