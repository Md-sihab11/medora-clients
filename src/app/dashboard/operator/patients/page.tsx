"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarDays, Check, Search, Users, X } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMyAppointments, useUpdateAppointmentStatus } from "@/lib/hooks/appointments";
import type { Appointment } from "@/lib/types";

type PendingAction = { appointment: Appointment; status: "COMPLETED" | "CANCELLED" };

function toDateInput(value: Date) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}
function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-BD", { hour: "2-digit", minute: "2-digit" });
}

export default function OperatorPatientsPage() {
  const [selectedDate, setSelectedDate] = useState(() => toDateInput(new Date()));
  const [query, setQuery] = useState("");
  const [confirmTarget, setConfirmTarget] = useState<PendingAction | null>(null);
  const appointmentsQuery = useMyAppointments();
  const updateMutation = useUpdateAppointmentStatus();
  const appointments = appointmentsQuery.data ?? [];

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return appointments
      .filter((appointment) => {
        const date = toDateInput(new Date(appointment.startAt));
        const patientName = appointment.patient?.name ?? "";
        return date === selectedDate && (!q || patientName.toLowerCase().includes(q) || appointment.reason.toLowerCase().includes(q) || appointment.id.toLowerCase().includes(q));
      })
      .sort((a, b) => a.startAt.localeCompare(b.startAt));
  }, [appointments, selectedDate, query]);

  function confirmAction() {
    if (!confirmTarget) return;
    updateMutation.mutate(
      { id: confirmTarget.appointment.id, status: confirmTarget.status },
      {
        onSuccess: () => {
          toast.success(confirmTarget.status === "COMPLETED" ? "Appointment marked completed" : "Appointment cancelled");
          setConfirmTarget(null);
        },
        onError: (error) => toast.error(error.message),
      }
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Patient queue" description="Appointments for your doctor account, loaded from GET /api/appointments/me. Status changes are saved through the backend." />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search patient, reason or ID…" className="h-11 pl-10" aria-label="Search appointments" />
        </div>
        <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Appointment date
          <Input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="h-11 w-44 font-normal normal-case tracking-normal text-foreground" />
        </label>
      </div>

      {appointmentsQuery.isLoading ? <p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading patient appointments…</p>
      : appointmentsQuery.isError ? <p className="rounded-xl border border-destructive/30 p-8 text-center text-sm text-destructive">{appointmentsQuery.error.message}</p>
      : rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <Users className="mx-auto size-9 text-muted-foreground" />
          <h2 className="mt-3 font-bold text-foreground">{query.trim() ? "No matching appointments" : "No appointments on this date"}</h2>
          <p className="mt-1 text-sm text-muted-foreground">The backend returned no matching patient appointments for the selected date.</p>
        </div>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-extrabold text-foreground">{rows.length} appointment{rows.length === 1 ? "" : "s"}</h2>
            <p className="text-xs text-muted-foreground">Patient details are shown only when returned by the backend.</p>
          </div>
          <div className="divide-y divide-border">
            {rows.map((appointment) => (
              <article key={appointment.id} className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-foreground">{appointment.patient?.name ?? "Patient name unavailable"}</h3>
                    <StatusBadge status={appointment.status} />
                    <StatusBadge status={appointment.paymentStatus} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{compactId(appointment.id)} · {formatTime(appointment.startAt)}–{formatTime(appointment.endAt)}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{appointment.reason || "No reason supplied."}</p>
                </div>
                {appointment.status === "BOOKED" ? (
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {appointment.paymentStatus !== "PENDING" && new Date(appointment.endAt) <= new Date() ? (
                      <Button type="button" size="sm" onClick={() => setConfirmTarget({ appointment, status: "COMPLETED" })}><Check /> Complete</Button>
                    ) : null}
                    {appointment.paymentStatus !== "PENDING" && appointment.paymentStatus !== "PAID" ? (
                      <Button type="button" size="sm" variant="outline" onClick={() => setConfirmTarget({ appointment, status: "CANCELLED" })}><X /> Cancel</Button>
                    ) : null}
                    {appointment.paymentStatus === "PENDING" || appointment.paymentStatus === "PAID" ? (
                      <span className="text-xs text-muted-foreground">
                        {appointment.paymentStatus === "PENDING" ? "Wait for payment to finish before changing this booking." : "Paid appointments cannot be cancelled. Completion is available after the scheduled end time."}
                      </span>
                    ) : new Date(appointment.endAt) > new Date() ? (
                      <span className="text-xs text-muted-foreground">Completion becomes available after the scheduled end time.</span>
                    ) : null}
                  </div>
                ) : <span className="text-xs text-muted-foreground">No further status action</span>}
              </article>
            ))}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={confirmTarget !== null}
        onOpenChange={(open) => { if (!open) setConfirmTarget(null); }}
        title={confirmTarget?.status === "COMPLETED" ? "Mark appointment completed?" : "Cancel appointment?"}
        description={confirmTarget ? `This changes appointment ${compactId(confirmTarget.appointment.id)} in the backend to ${confirmTarget.status.toLowerCase()}.` : ""}
        confirmLabel={confirmTarget?.status === "COMPLETED" ? "Mark completed" : "Cancel appointment"}
        destructive={confirmTarget?.status === "CANCELLED"}
        onConfirm={confirmAction}
      />
      {updateMutation.isPending ? <p className="text-xs text-muted-foreground">Saving appointment status…</p> : null}
    </div>
  );
}
