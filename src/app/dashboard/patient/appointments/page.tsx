"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CalendarDays, MapPin, Search, Stethoscope } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMyAppointments, useUpdateAppointmentStatus } from "@/lib/hooks/appointments";
import { useDoctors } from "@/lib/hooks/doctors";
import { useCheckout } from "@/lib/hooks/payments";
import { api } from "@/lib/api";
import type { Appointment, Clinic, Department } from "@/lib/types";

type TabValue = "ALL" | "BOOKED" | "COMPLETED" | "CANCELLED";

const TABS: { value: TabValue; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "BOOKED", label: "Booked" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const EMPTY_COPY: Record<TabValue, { title: string; description: string }> = {
  ALL: {
    title: "No appointments yet",
    description: "After you book a real doctor slot, your appointment will appear here.",
  },
  BOOKED: {
    title: "No booked appointments",
    description: "Your upcoming appointments will appear here.",
  },
  COMPLETED: {
    title: "No completed visits yet",
    description: "Completed consultations will appear here.",
  },
  CANCELLED: {
    title: "Nothing cancelled",
    description: "Appointments you cancel will be listed here.",
  },
};

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-BD", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
}

function formatFee(value: number): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function PatientAppointmentsPage() {
  const [tab, setTab] = useState<TabValue>("ALL");
  const [query, setQuery] = useState("");
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);

  // These hooks read the signed-in patient's real records from the backend.
  const appointmentsQuery = useMyAppointments();
  const doctorsQuery = useDoctors({ limit: 50 });
  const departmentsQuery = useQuery({
    queryKey: ["departments"],
    queryFn: () => api.get<Department[]>("/api/departments"),
  });
  const clinicsQuery = useQuery({
    queryKey: ["clinics"],
    queryFn: () => api.get<Clinic[]>("/api/clinics"),
  });
  const updateStatus = useUpdateAppointmentStatus();
  const checkout = useCheckout();

  const appointments = appointmentsQuery.data ?? [];
  const doctors = doctorsQuery.data?.items ?? [];
  const departments = departmentsQuery.data ?? [];
  const clinics = clinicsQuery.data ?? [];

  const doctorById = useMemo(
    () => new Map(doctors.map((doctor) => [doctor.id, doctor])),
    [doctors]
  );
  const departmentById = useMemo(
    () => new Map(departments.map((department) => [department.id, department])),
    [departments]
  );
  const clinicById = useMemo(
    () => new Map(clinics.map((clinic) => [clinic.id, clinic])),
    [clinics]
  );

  const filteredAppointments = useMemo(() => {
    const search = query.trim().toLowerCase();

    return appointments
      .filter((appointment) => tab === "ALL" || appointment.status === tab)
      .filter((appointment) => {
        if (!search) return true;
        const doctor = doctorById.get(appointment.doctorId);
        const department = doctor
          ? departmentById.get(doctor.departmentId)
          : undefined;
        return [doctor?.name, department?.name, appointment.reason]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(search));
      })
      .sort(
        (a, b) =>
          new Date(b.startAt).getTime() - new Date(a.startAt).getTime()
      );
  }, [appointments, tab, query, doctorById, departmentById]);

  function handleCancel() {
    if (!cancelTarget) return;

    updateStatus.mutate(
      { id: cancelTarget.id, status: "CANCELLED" },
      {
        onSuccess: () => {
          toast.success("Appointment cancelled.");
          setCancelTarget(null);
        },
        onError: (error) => {
          toast.error(error.message);
        },
      }
    );
  }

  const isLoading =
    appointmentsQuery.isLoading ||
    doctorsQuery.isLoading ||
    departmentsQuery.isLoading ||
    clinicsQuery.isLoading;

  return (
    <div className="space-y-8">
      <PageHeader
        title="My appointments"
        description="Your appointments are loaded from Medora. You can review their status and cancel eligible bookings."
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

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search doctor, department or reason..."
          className="h-11 pl-10"
          aria-label="Search appointments"
        />
      </div>

      {appointmentsQuery.isError ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
          Your appointments could not be loaded. Please refresh the page or sign in again.
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
      ) : (
        <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)}>
          <TabsList>
            {TABS.map((entry) => {
              const count =
                entry.value === "ALL"
                  ? appointments.length
                  : appointments.filter((item) => item.status === entry.value).length;

              return (
                <TabsTrigger key={entry.value} value={entry.value}>
                  {entry.label}
                  <span className="ml-1 text-xs font-bold text-muted-foreground">
                    {count}
                  </span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {TABS.map((entry) => (
            <TabsContent key={entry.value} value={entry.value} className="space-y-4">
              {filteredAppointments.length === 0 ? (
                <EmptyState
                  icon={query.trim() ? Search : Stethoscope}
                  title={
                    query.trim()
                      ? "No matching appointments"
                      : EMPTY_COPY[entry.value].title
                  }
                  description={
                    query.trim()
                      ? "Try another search term or clear the search field."
                      : EMPTY_COPY[entry.value].description
                  }
                  action={
                    !query.trim() && entry.value === "ALL"
                      ? { label: "Find a specialist", href: "/doctors" }
                      : undefined
                  }
                />
              ) : (
                <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-sm">
                  {filteredAppointments.map((appointment) => {
                    const doctor = doctorById.get(appointment.doctorId);
                    const department = doctor
                      ? departmentById.get(doctor.departmentId)
                      : undefined;
                    const clinic = clinicById.get(appointment.clinicId);

                    return (
                      <article
                        key={appointment.id}
                        className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm font-bold text-foreground">
                              {doctor?.name ?? "Medora specialist"}
                            </h3>
                            <StatusBadge
                              status={appointment.status}
                              label={
                                appointment.status === "BOOKED" && appointment.paymentStatus === "PAID"
                                  ? "Pending admin decision"
                                  : undefined
                              }
                            />
                            {appointment.paymentStatus !== "NOT_INTEGRATED" ? (
                              <StatusBadge
                                status={appointment.paymentStatus}
                                label={appointment.paymentStatus === "PAID" ? "Payment confirmed" : undefined}
                              />
                            ) : null}
                          </div>

                          <p className="mt-1 text-xs font-semibold text-primary">
                            {department?.name ?? "Specialist consultation"} · {appointment.id}
                          </p>

                          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="size-3.5" />
                              {formatDateTime(appointment.startAt)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="size-3.5" />
                              {clinic?.name ?? "Clinic details unavailable"}
                            </span>
                          </p>

                          {appointment.reason ? (
                            <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                              Reason: {appointment.reason}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-3">
                          <span className="text-sm font-extrabold text-foreground">
                            {formatFee(appointment.consultationFee)}
                          </span>
                          {appointment.status === "BOOKED" &&
                          (appointment.paymentStatus === "NOT_INTEGRATED" ||
                            appointment.paymentStatus === "FAILED") ? (
                            <Button
                              size="sm"
                              onClick={() =>
                                checkout.mutate(appointment.id, {
                                  onError: (error) => toast.error(error.message),
                                })
                              }
                              disabled={checkout.isPending}
                            >
                              {checkout.isPending ? "Opening..." : "Pay now"}
                            </Button>
                          ) : null}
                          {appointment.status === "BOOKED" ? (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => setCancelTarget(appointment)}
                              disabled={updateStatus.isPending}
                            >
                              Cancel
                            </Button>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}

      <ConfirmDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open && !updateStatus.isPending) setCancelTarget(null);
        }}
        title="Cancel this appointment?"
        description={
          cancelTarget
            ? "Your booking will be cancelled by Medora. The backend checks payment state and appointment time before allowing cancellation."
            : ""
        }
        confirmLabel={updateStatus.isPending ? "Cancelling..." : "Yes, cancel it"}
        cancelLabel="Keep appointment"
        destructive
        onConfirm={handleCancel}
      />
    </div>
  );
}
