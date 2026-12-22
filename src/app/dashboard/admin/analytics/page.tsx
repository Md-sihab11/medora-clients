"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  CalendarCheck2,
  IndianRupee,
  Star,
  TrendingUp,
  UsersRound,
} from "lucide-react";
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
 * Phase 2 replaces these constants with live React Query hooks.
 */
const APPOINTMENTS_PER_DAY = [
  { day: "Wed", count: 48 },
  { day: "Thu", count: 62 },
  { day: "Fri", count: 39 },
  { day: "Sat", count: 71 },
  { day: "Sun", count: 84 },
  { day: "Mon", count: 66 },
  { day: "Tue", count: 57 },
];

const REVENUE_BY_MONTH = [
  { month: "July 2026", appointments: 318, revenue: 241400, growth: 6.2 },
  { month: "August 2026", appointments: 341, revenue: 262800, growth: 8.9 },
  { month: "September 2026", appointments: 336, revenue: 255100, growth: -2.9 },
  { month: "October 2026", appointments: 379, revenue: 294700, growth: 15.5 },
  { month: "November 2026", appointments: 402, revenue: 318200, growth: 8.0 },
  { month: "December 2026", appointments: 412, revenue: 386400, growth: 9.4 },
];

const DEPARTMENT_BREAKDOWN = [
  { name: "Cardiology", appointments: 682, share: 24 },
  { name: "Pediatrics", appointments: 541, share: 19 },
  { name: "Neurology", appointments: 455, share: 16 },
  { name: "Orthopedics", appointments: 427, share: 15 },
  { name: "Dermatology", appointments: 399, share: 14 },
  { name: "Gynecology & Obstetrics", appointments: 343, share: 12 },
];

const TOP_SPECIALISTS = [
  {
    name: "Dr. Farhana Rahman",
    department: "Cardiology",
    appointments: 184,
    revenue: 147200,
    rating: 4.9,
  },
  {
    name: "Dr. Kamrul Hasan",
    department: "Neurology",
    appointments: 161,
    revenue: 161000,
    rating: 4.8,
  },
  {
    name: "Dr. Imran Hossain",
    department: "Orthopedics",
    appointments: 147,
    revenue: 161700,
    rating: 4.8,
  },
  {
    name: "Dr. Sneha Das",
    department: "Pediatrics",
    appointments: 132,
    revenue: 79200,
    rating: 4.7,
  },
  {
    name: "Dr. Nusrat Jahan",
    department: "Dermatology",
    appointments: 118,
    revenue: 88500,
    rating: 4.7,
  },
];

function initials(name: string) {
  return name
    .replace(/^Dr\.\s*/, "")
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function AdminAnalyticsPage() {
  const maxDay = Math.max(...APPOINTMENTS_PER_DAY.map((entry) => entry.count));

  return (
    <div className="space-y-8">
      <PageHeader
        title="Platform analytics"
        description="Volume, revenue and department performance across Medora for the last 30 days."
      />

      {/* Stat row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total appointments"
          value="2,847"
          hint="All-time bookings across departments"
          icon={CalendarCheck2}
          trend={{ value: "11% vs last month", direction: "up" }}
        />
        <StatCard
          label="Avg. consultation fee"
          value="৳ 780"
          hint="Weighted across 6 departments"
          icon={IndianRupee}
          trend={{ value: "4.2% vs last month", direction: "up" }}
        />
        <StatCard
          label="Completion rate"
          value="86%"
          hint="412 booked · 348 completed in December"
          icon={TrendingUp}
          trend={{ value: "2.1 pts vs last month", direction: "up" }}
        />
        <StatCard
          label="Active patients"
          value="964"
          hint="Booked at least once in 90 days"
          icon={UsersRound}
          trend={{ value: "5.6% vs last month", direction: "up" }}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        {/* Bar chart */}
        <section className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div>
            <h2 className="text-base font-extrabold text-foreground">
              Appointments per day
            </h2>
            <p className="text-xs text-muted-foreground">
              Last 7 days — Wednesday to Tuesday
            </p>
          </div>

          <div className="mt-6 flex h-52 items-end gap-3 sm:gap-4">
            {APPOINTMENTS_PER_DAY.map((entry) => (
              <div
                key={entry.day}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-xs font-extrabold text-foreground">
                  {entry.count}
                </span>
                <div
                  className="w-full rounded-t-lg bg-primary/80 transition-all"
                  style={{
                    height: `${Math.round((entry.count / maxDay) * 100)}%`,
                  }}
                  role="img"
                  aria-label={`${entry.day}: ${entry.count} appointments`}
                />
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  {entry.day}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Department breakdown */}
        <section className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div>
            <h2 className="text-base font-extrabold text-foreground">
              Department breakdown
            </h2>
            <p className="text-xs text-muted-foreground">
              Share of 2,847 lifetime appointments
            </p>
          </div>

          <ul className="mt-5 flex-1 space-y-4">
            {DEPARTMENT_BREAKDOWN.map((dept) => (
              <li key={dept.name}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-semibold text-foreground">
                    {dept.name}
                  </span>
                  <span className="shrink-0 text-xs font-bold text-muted-foreground">
                    {dept.appointments.toLocaleString()} · {dept.share}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${dept.share}%` }}
                    aria-hidden="true"
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        {/* Revenue by month */}
        <section className="rounded-2xl border border-border bg-card shadow-sm">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-extrabold text-foreground">
              Revenue by month
            </h2>
            <p className="text-xs text-muted-foreground">
              Gross booking value before refunds
            </p>
          </div>

          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Month
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Appointments
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Revenue
                </TableHead>
                <TableHead className="px-4 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Growth
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {REVENUE_BY_MONTH.map((entry) => (
                <TableRow key={entry.month}>
                  <TableCell className="px-4 text-sm font-bold text-foreground">
                    {entry.month}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {entry.appointments}
                  </TableCell>
                  <TableCell className="text-sm font-bold text-foreground">
                    ৳ {entry.revenue.toLocaleString()}
                  </TableCell>
                  <TableCell className="px-4 text-right">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${
                        entry.growth >= 0
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                          : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400"
                      }`}
                    >
                      {entry.growth >= 0 ? "▲" : "▼"} {Math.abs(entry.growth)}%
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>

        {/* Top specialists */}
        <section className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div>
            <h2 className="text-base font-extrabold text-foreground">
              Top specialists
            </h2>
            <p className="text-xs text-muted-foreground">
              By completed appointments, all time
            </p>
          </div>

          <ol className="mt-5 flex-1 space-y-4">
            {TOP_SPECIALISTS.map((doctor, index) => (
              <li key={doctor.name} className="flex items-center gap-3">
                <span className="w-4 shrink-0 text-center text-xs font-extrabold text-muted-foreground">
                  {index + 1}
                </span>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">
                  {initials(doctor.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-foreground">
                    {doctor.name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {doctor.department} · {doctor.appointments} appointments
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-sm font-extrabold text-foreground">
                    ৳ {doctor.revenue.toLocaleString()}
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    {doctor.rating.toFixed(1)}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
