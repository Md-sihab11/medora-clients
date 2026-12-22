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
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyAppointments } from "@/lib/hooks/appointments";
import { useDoctors } from "@/lib/hooks/doctors";
import { useMyPrescriptions } from "@/lib/hooks/practice";
import { useClinics } from "@/lib/hooks/admin";
import { useAuth } from "@/lib/auth";
import type { Appointment } from "@/lib/types";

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
    title: "Payment status",
    description: "Check payment status and retry checkout for eligible bookings.",
  },
  {
    href: "/dashboard/patient/tickets",
    icon: MessageCircleHeart,
    title: "Contact support",
    description: "Create a support request and view its latest saved reply.",
  },
];

function formatDateTime(value: string) {
  const date = new Date(value);
  return {
    date: date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    time: date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }),
  };
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function StatRow({
  appointments,
  prescriptionCount,
}: {
  appointments: Appointment[];
  prescriptionCount: number;
}) {
  const upcoming = appointments.filter((apt) => apt.status === "BOOKED");
  const completed = appointments.filter((apt) => apt.status === "COMPLETED");
  const spent = appointments
    .filter((apt) => apt.paymentStatus === "PAID")
    .reduce((total, apt) => total + (apt.consultationFee ?? 0), 0);

  const next = upcoming
    .slice()
    .sort((a, b) => +new Date(a.startAt) - +new Date(b.startAt))[0];
  const nextLabel = next
    ? `${new Date(next.startAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      })}, ${formatDateTime(next.startAt).time}`
    : "No visit booked yet";

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Upcoming visits"
        value={upcoming.length}
        hint={nextLabel}
        icon={CalendarCheck2}
      />
      <StatCard
        label="Completed"
        value={completed.length}
        hint="Consultations on record"
        icon={FileText}
      />
      <StatCard
        label="Prescriptions"
        value={prescriptionCount}
        hint={prescriptionCount ? "Saved by your doctor" : "Appears after a doctor creates one"}
        icon={Pill}
      />
      <StatCard
        label="Total paid"
        value={`৳ ${spent.toLocaleString()}`}
        hint="Confirmed by Stripe webhook"
        icon={CreditCard}
      />
    </div>
  );
}

function AppointmentList({
  appointments,
  doctorNames,
  clinicNames,
}: {
  appointments: Appointment[];
  doctorNames: Map<string, string>;
  clinicNames: Map<string, string>;
}) {
  const sorted = appointments
    .slice()
    .sort((a, b) => +new Date(b.startAt) - +new Date(a.startAt));

  if (sorted.length === 0) {
    return (
      <div className="px-5 py-10">
        <EmptyState
          icon={CalendarDays}
          title="No appointments yet"
          description="Find a verified specialist, pick a real slot and book — your visits will appear here."
          action={{ label: "Browse specialists", href: "/doctors" }}
        />
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {sorted.slice(0, 6).map((appointment) => {
        const { date, time } = formatDateTime(appointment.startAt);
        const doctorName =
          doctorNames.get(appointment.doctorId) ?? "Doctor profile unavailable";

        return (
          <article
            key={appointment.id}
            className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-sm font-bold text-foreground">
                  {doctorName}
                </h3>
                <StatusBadge status={appointment.status} />
                {appointment.paymentStatus !== "NOT_INTEGRATED" ? (
                  <StatusBadge status={appointment.paymentStatus} />
                ) : null}
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-3.5" />
                  {date}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="size-3.5" />
                  {time}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  Clinic {appointment.clinicId.slice(-6).toUpperCase()}
                </span>
              </p>
              {appointment.reason ? (
                <p className="mt-1.5 truncate text-xs text-muted-foreground">
                  Reason: {appointment.reason}
                </p>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="text-sm font-extrabold text-foreground">
                ৳ {(appointment.consultationFee ?? 0).toLocaleString()}
              </span>
              <Link
                href="/dashboard/patient/appointments"
                className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition hover:bg-primary/90"
              >
                Manage
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default function PatientDashboardPage() {
  const { user } = useAuth();
  const appointments = useMyAppointments();
  const prescriptions = useMyPrescriptions();
  const doctors = useDoctors({ limit: 50 });
  const clinics = useClinics();

  const list = appointments.data ?? [];
  const doctorNames = new Map(
    (doctors.data?.items ?? []).map((doctor) => [doctor.id, doctor.name])
  );

  const clinicNames = new Map(
    (clinics.data ?? []).map((clinic) => [clinic.id, clinic.name])
  );
  const loading = appointments.isLoading;

  return (
    <div className="space-y-8">
      <PageHeader
        title={`${greeting()}${user?.name ? `, ${user.name.split(" ")[0]}` : ""}`}
        description="Here is what your care calendar looks like."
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

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : (
        <StatRow
          appointments={list}
          prescriptionCount={prescriptions.data?.length ?? 0}
        />
      )}

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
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

          {loading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : (
            <AppointmentList appointments={list} doctorNames={doctorNames} clinicNames={clinicNames} />
          )}
        </section>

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
    </div>
  );
}
