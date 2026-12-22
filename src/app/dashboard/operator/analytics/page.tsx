"use client";

import {
  BadgeCheck,
  CalendarCheck2,
  Star,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with the analytics API.
 */
const LAST_7_DAYS = [
  { day: "Wed", date: "16 Dec", appointments: 3 },
  { day: "Thu", date: "17 Dec", appointments: 4 },
  { day: "Fri", date: "18 Dec", appointments: 2 },
  { day: "Sat", date: "19 Dec", appointments: 5 },
  { day: "Sun", date: "20 Dec", appointments: 3 },
  { day: "Mon", date: "21 Dec", appointments: 6 },
  { day: "Tue", date: "22 Dec", appointments: 4 },
];

const MONTHLY_REVENUE = [
  { month: "December 2026 (so far)", appointments: 62, completed: 48, revenue: 38400 },
  { month: "November 2026", appointments: 148, completed: 131, revenue: 104800 },
  { month: "October 2026", appointments: 152, completed: 134, revenue: 107200 },
  { month: "September 2026", appointments: 139, completed: 121, revenue: 96800 },
];

const DEPARTMENT_BREAKDOWN = [
  { department: "Cardiology", consultations: 41, share: 34 },
  { department: "Neurology", consultations: 33, share: 27 },
  { department: "Pediatrics", consultations: 21, share: 17 },
  { department: "Dermatology", consultations: 15, share: 13 },
  { department: "Gynecology", consultations: 11, share: 9 },
];

export default function OperatorAnalyticsPage() {
  const maxDaily = Math.max(...LAST_7_DAYS.map((entry) => entry.appointments));

  return (
    <div className="space-y-8">
      <PageHeader
        title="Analytics"
        description="Your performance snapshot for December 2026 — earnings, appointments, completion rate and patient ratings."
      />

      {/* Stat row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue this month"
          value="৳ 38,400"
          hint="48 completed consultations"
          icon={Wallet}
          trend={{ value: "12% vs same period in Nov", direction: "up" }}
        />
        <StatCard
          label="Appointments"
          value={62}
          hint="Month to date · 14 upcoming"
          icon={CalendarCheck2}
          trend={{ value: "9% vs same period in Nov", direction: "up" }}
        />
        <StatCard
          label="Completion rate"
          value="92%"
          hint="48 of 52 settled visits completed"
          icon={BadgeCheck}
          trend={{ value: "3 pts vs November", direction: "up" }}
        />
        <StatCard
          label="Average rating"
          value="4.8"
          hint="From 96 patient reviews"
          icon={Star}
          trend={{ value: "0.2 vs November", direction: "up" }}
        />
      </div>

      {/* CSS bar chart */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-foreground">
              Appointments per day
            </h2>
            <p className="text-xs text-muted-foreground">
              Last 7 days · {LAST_7_DAYS.reduce((sum, entry) => sum + entry.appointments, 0)}{" "}
              total consultations
            </p>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Peak: {maxDaily} on Mon
          </span>
        </div>

        <div className="mt-8 flex items-end gap-2 sm:gap-4">
          {LAST_7_DAYS.map((entry) => (
            <div
              key={entry.date}
              className="flex h-56 flex-1 flex-col items-center justify-between gap-2"
            >
              <span className="text-xs font-extrabold text-foreground">
                {entry.appointments}
              </span>
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  className="w-full max-w-12 rounded-t-lg bg-primary/70 transition-all hover:bg-primary"
                  style={{
                    height: `${Math.max(10, Math.round((entry.appointments / maxDaily) * 160))}px`,
                  }}
                  title={`${entry.date}: ${entry.appointments} appointments`}
                />
              </div>
              <span className="text-center text-[11px] font-bold text-muted-foreground">
                {entry.day}
                <span className="block font-normal">{entry.date.slice(0, 2)}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        {/* Revenue by month */}
        <section className="rounded-2xl border border-border bg-card shadow-sm">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-extrabold text-foreground">
              Revenue by month
            </h2>
            <p className="text-xs text-muted-foreground">
              Settled consultation fees · ৳ Bangladeshi Taka
            </p>
          </div>

          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Month
                </TableHead>
                <TableHead className="text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Appointments
                </TableHead>
                <TableHead className="text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Completed
                </TableHead>
                <TableHead className="pr-5 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Revenue
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MONTHLY_REVENUE.map((row) => (
                <TableRow key={row.month}>
                  <TableCell className="pl-5 text-sm font-bold text-foreground">
                    {row.month}
                  </TableCell>
                  <TableCell className="text-right text-sm text-muted-foreground">
                    {row.appointments}
                  </TableCell>
                  <TableCell className="text-right text-sm text-muted-foreground">
                    {row.completed}
                  </TableCell>
                  <TableCell className="pr-5 text-right text-sm font-extrabold text-foreground">
                    ৳ {row.revenue.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>

        {/* Department breakdown */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-foreground">
            Department breakdown
          </h2>
          <p className="text-xs text-muted-foreground">
            Share of consultations across Medora departments this month
          </p>

          <ul className="mt-5 space-y-4">
            {DEPARTMENT_BREAKDOWN.map((entry) => (
              <li key={entry.department}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-bold text-foreground">
                    {entry.department}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {entry.consultations} consults · {entry.share}%
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary/70"
                    style={{ width: `${entry.share}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
