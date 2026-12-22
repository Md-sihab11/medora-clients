"use client";

import { useState } from "react";
import { Activity, CalendarDays, Star, Users, Wallet } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOperatorAnalytics } from "@/lib/hooks/admin";

type Period = "7d" | "30d" | "90d" | "12m" | "all";
const PERIODS: Record<Period, string> = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  "12m": "Last 12 months",
  all: "All time",
};
function money(value: number) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(value);
}

export default function AdminAnalyticsPage() {
  const [period, setPeriod] = useState<Period>("30d");
  const analyticsQuery = useOperatorAnalytics({ period });
  const data = analyticsQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader title="Platform analytics" description="All metrics are retrieved from the backend analytics endpoint. Revenue shows gross successful payments, not net revenue." />
      <div className="flex justify-end">
        <Select value={period} onValueChange={(value) => setPeriod(value as Period)}>
          <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
          <SelectContent>{Object.entries(PERIODS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {analyticsQuery.isLoading ? <div className="rounded-2xl border border-border p-8 text-center text-sm text-muted-foreground">Loading analytics from backend…</div>
      : analyticsQuery.isError ? <div className="rounded-2xl border border-destructive/30 p-8 text-center text-sm text-destructive">{analyticsQuery.error.message}</div>
      : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard title="Appointments" value={data.overview.totalAppointments.toLocaleString()} icon={CalendarDays} />
            <StatCard title="Patients" value={data.overview.totalPatients.toLocaleString()} icon={Users} />
            <StatCard title="Approved doctors" value={data.overview.approvedDoctors.toLocaleString()} icon={Activity} />
            <StatCard title="Average doctor rating" value={data.overview.averageDoctorRating.toFixed(2)} icon={Star} />
            <StatCard title="Reviews" value={data.overview.totalReviews.toLocaleString()} icon={Star} />
            <StatCard title="Gross successful payments" value={money(data.revenue.total)} icon={Wallet} />
          </div>

          <section className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-5">
              <h2 className="font-bold">Appointment trend</h2>
              <p className="mt-1 text-xs text-muted-foreground">Counts returned for the selected period.</p>
              {data.appointments.trend.length === 0 ? <p className="mt-6 text-sm text-muted-foreground">No appointment trend data for this period.</p> : (
                <div className="mt-5 space-y-3">
                  {data.appointments.trend.map((item) => {
                    const maximum = Math.max(1, ...data.appointments.trend.map((entry) => entry.count));
                    return <div key={item.date} className="grid grid-cols-[95px_1fr_36px] items-center gap-3 text-xs">
                      <span className="text-muted-foreground">{item.date}</span>
                      <span className="h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${(item.count / maximum) * 100}%` }} /></span>
                      <span className="text-right font-bold tabular-nums">{item.count}</span>
                    </div>;
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-card p-5">
              <h2 className="font-bold">Appointments by department</h2>
              <p className="mt-1 text-xs text-muted-foreground">Department names and counts from backend aggregation.</p>
              {data.appointments.byDepartment.length === 0 ? <p className="mt-6 text-sm text-muted-foreground">No department appointment data.</p> : (
                <div className="mt-5 space-y-3">
                  {data.appointments.byDepartment.map((item) => <div key={item.departmentId} className="flex items-center justify-between gap-3 border-b border-border pb-2 text-sm">
                    <span>{item.departmentName}</span><strong className="tabular-nums">{item.appointmentCount}</strong>
                  </div>)}
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-bold">Top doctors</h2>
            <p className="mt-1 text-xs text-muted-foreground">Ranked by backend appointment counts.</p>
            {data.appointments.topDoctors.length === 0 ? <p className="mt-6 text-sm text-muted-foreground">No doctor activity to show for this period.</p> : (
              <div className="mt-4 divide-y divide-border">
                {data.appointments.topDoctors.map((doctor, index) => <div key={doctor.doctorId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div><span className="mr-3 text-xs font-bold text-muted-foreground">#{index + 1}</span><span className="font-semibold">{doctor.doctorName}</span></div>
                  <div className="flex gap-4 text-xs text-muted-foreground"><span>{doctor.appointmentCount} appointments</span><span>{doctor.completedAppointments} completed</span></div>
                </div>)}
              </div>
            )}
          </section>
          <p className="text-xs text-muted-foreground">{data.revenue.note}</p>
        </>
      ) : <p className="rounded-2xl border border-border p-8 text-center text-sm text-muted-foreground">No analytics data returned by backend.</p>}
    </div>
  );
}
