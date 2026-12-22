"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  CalendarClock,
  CalendarDays,
  Clock3,
  MapPin,
  Receipt,
  Search,
  Stethoscope,
  Video,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type AppointmentStatus = "BOOKED" | "COMPLETED" | "CANCELLED";
type PaymentStatus = "NOT_INTEGRATED" | "PENDING" | "PAID" | "FAILED";
type AppointmentMode = "VIDEO" | "IN_PERSON";
type TabValue = "ALL" | AppointmentStatus;

type Appointment = {
  id: string;
  doctorName: string;
  department: string;
  date: string;
  time: string;
  mode: AppointmentMode;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  fee: number;
  clinic: string;
};

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with live React Query hooks.
 */
const SAMPLE_APPOINTMENTS: Appointment[] = [
  {
    id: "APT-1051",
    doctorName: "Dr. Farhana Rahman",
    department: "Cardiology",
    date: "2026-12-26",
    time: "10:30 AM",
    mode: "VIDEO",
    status: "BOOKED",
    paymentStatus: "PENDING",
    fee: 800,
    clinic: "Medora Heart Centre, Dhanmondi",
  },
  {
    id: "APT-1049",
    doctorName: "Dr. Kamrul Hasan",
    department: "Neurology",
    date: "2026-12-30",
    time: "04:15 PM",
    mode: "IN_PERSON",
    status: "BOOKED",
    paymentStatus: "PAID",
    fee: 1000,
    clinic: "City Brain Clinic, Gulshan",
  },
  {
    id: "APT-1046",
    doctorName: "Dr. Imrul Kayes",
    department: "Dermatology",
    date: "2026-12-23",
    time: "06:00 PM",
    mode: "VIDEO",
    status: "BOOKED",
    paymentStatus: "PAID",
    fee: 700,
    clinic: "Online consultation",
  },
  {
    id: "APT-1039",
    doctorName: "Dr. Nabila Chowdhury",
    department: "Gynecology",
    date: "2026-12-18",
    time: "11:30 AM",
    mode: "IN_PERSON",
    status: "COMPLETED",
    paymentStatus: "PAID",
    fee: 900,
    clinic: "Medora Women's Clinic, Uttara",
  },
  {
    id: "APT-1033",
    doctorName: "Dr. Sneha Das",
    department: "Pediatrics",
    date: "2026-12-12",
    time: "11:00 AM",
    mode: "VIDEO",
    status: "COMPLETED",
    paymentStatus: "PAID",
    fee: 600,
    clinic: "Online consultation",
  },
  {
    id: "APT-1028",
    doctorName: "Dr. Rafiqul Islam",
    department: "Orthopedics",
    date: "2026-12-05",
    time: "03:45 PM",
    mode: "IN_PERSON",
    status: "COMPLETED",
    paymentStatus: "PAID",
    fee: 750,
    clinic: "Square Hospital, Panthapath",
  },
  {
    id: "APT-1024",
    doctorName: "Dr. Farhana Rahman",
    department: "Cardiology",
    date: "2026-11-28",
    time: "12:15 PM",
    mode: "VIDEO",
    status: "CANCELLED",
    paymentStatus: "FAILED",
    fee: 800,
    clinic: "Online consultation",
  },
  {
    id: "APT-1019",
    doctorName: "Dr. Kamrul Hasan",
    department: "Neurology",
    date: "2026-11-20",
    time: "05:00 PM",
    mode: "IN_PERSON",
    status: "CANCELLED",
    paymentStatus: "NOT_INTEGRATED",
    fee: 1000,
    clinic: "City Brain Clinic, Gulshan",
  },
];

const TABS: { value: TabValue; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "BOOKED", label: "Booked" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const EMPTY_COPY: Record<TabValue, { title: string; description: string }> = {
  ALL: {
    title: "No appointments yet",
    description:
      "Once you book a consultation it appears here with its live status, fee and receipt.",
  },
  BOOKED: {
    title: "No booked appointments",
    description:
      "Consultations you reserve show up here until they are completed or cancelled.",
  },
  COMPLETED: {
    title: "No completed visits yet",
    description:
      "Finished consultations — along with their prescriptions and receipts — are collected here.",
  },
  CANCELLED: {
    title: "Nothing cancelled",
    description:
      "Appointments you cancel will be listed here with their refund status.",
  },
};

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState(SAMPLE_APPOINTMENTS);
  const [tab, setTab] = useState<TabValue>("ALL");
  const [query, setQuery] = useState("");
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);

  const matchesSearch = (appointment: Appointment) =>
    appointment.doctorName.toLowerCase().includes(query.trim().toLowerCase());

  const listFor = (value: TabValue) =>
    appointments.filter(
      (appointment) =>
        (value === "ALL" || appointment.status === value) &&
        matchesSearch(appointment)
    );

  const handleCancel = () => {
    if (!cancelTarget) return;
    const target = cancelTarget;
    setAppointments((prev) =>
      prev.map((appointment) =>
        appointment.id === target.id
          ? { ...appointment, status: "CANCELLED" as const }
          : appointment
      )
    );
    setCancelTarget(null);
    toast.success("Appointment cancelled", {
      description: `${target.id} with ${target.doctorName} has been cancelled. Any settled fee is refunded within 3 working days.`,
    });
  };

  const renderRow = (appointment: Appointment) => (
    <article
      key={appointment.id}
      className="flex flex-col gap-4 px-5 py-4 xl:flex-row xl:items-center xl:justify-between"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-sm font-bold text-foreground">
            {appointment.doctorName}
          </h3>
          <StatusBadge status={appointment.status} />
          <StatusBadge status={appointment.paymentStatus} />
        </div>
        <p className="mt-1 text-xs font-semibold text-primary">
          {appointment.department} · {appointment.id}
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
            {appointment.mode === "VIDEO" ? "Video call" : appointment.clinic}
          </span>
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-extrabold text-foreground">
          ৳ {appointment.fee.toLocaleString()}
        </span>

        {appointment.status === "BOOKED" && appointment.mode === "VIDEO" ? (
          <Button
            size="sm"
            onClick={() =>
              toast.info("Video room", {
                description: "The consultation room opens 10 minutes before your appointment.",
              })
            }
          >
            <Video />
            Join video call
          </Button>
        ) : null}

        {appointment.status === "BOOKED" ? (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                toast.info("Reschedule request sent", {
                  description: `${appointment.doctorName}'s desk will confirm a new slot shortly.`,
                })
              }
            >
              <CalendarClock />
              Reschedule
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => setCancelTarget(appointment)}
            >
              Cancel
            </Button>
          </>
        ) : null}

        <Button
          size="sm"
          variant="ghost"
          onClick={() =>
            toast.info("Receipt", {
              description: `Full receipts for ${appointment.id} live on the payments page — downloads arrive in phase 2.`,
            })
          }
        >
          <Receipt />
          Receipt
        </Button>
      </div>
    </article>
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="My appointments"
        description="Filter, reschedule or cancel your consultations — and jump into video visits from here."
        actions={
          <Link
            href="/doctors"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
          >
            <Stethoscope className="size-4" />
            Book an appointment
          </Link>
        }
      />

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by doctor name…"
          className="h-11 pl-10"
          aria-label="Search appointments by doctor name"
        />
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)}>
        <TabsList>
          {TABS.map((entry) => (
            <TabsTrigger key={entry.value} value={entry.value}>
              {entry.label}
              <span className="ml-1 text-xs font-bold text-muted-foreground">
                {listFor(entry.value).length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {TABS.map((entry) => {
          const rows = listFor(entry.value);
          const searching = query.trim().length > 0;

          return (
            <TabsContent
              key={entry.value}
              value={entry.value}
              className="space-y-4"
            >
              {rows.length === 0 ? (
                <EmptyState
                  icon={searching ? Search : Stethoscope}
                  title={
                    searching
                      ? `No matches for “${query.trim()}”`
                      : EMPTY_COPY[entry.value].title
                  }
                  description={
                    searching
                      ? "Try a different doctor's name, or clear the search to see every appointment."
                      : EMPTY_COPY[entry.value].description
                  }
                  action={
                    searching || entry.value === "ALL"
                      ? { label: "Find a specialist", href: "/doctors" }
                      : undefined
                  }
                />
              ) : (
                <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-sm">
                  {rows.map(renderRow)}
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>

      <ConfirmDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        title="Cancel this appointment?"
        description={
          cancelTarget
            ? `${cancelTarget.id} with ${cancelTarget.doctorName} on ${formatDate(cancelTarget.date)} at ${cancelTarget.time} will be cancelled. You will get an SMS confirmation immediately.`
            : ""
        }
        confirmLabel="Yes, cancel it"
        cancelLabel="Keep appointment"
        destructive
        onConfirm={handleCancel}
      />
    </div>
  );
}
