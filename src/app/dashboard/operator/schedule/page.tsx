"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarClock, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useClinics } from "@/lib/hooks/admin";
import { useCreateSlot, useDeleteSlot, useMyDoctorProfile, useMySlots } from "@/lib/hooks/practice";
import type { MyAvailabilitySlot } from "@/lib/hooks/practice";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-BD", { weekday: "long", day: "numeric", month: "short", year: "numeric" });
}
function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-BD", { hour: "2-digit", minute: "2-digit" });
}
function toDateTime(date: string, time: string) {
  return new Date(`${date}T${time}:00`);
}

export default function OperatorSchedulePage() {
  const [clinicId, setClinicId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MyAvailabilitySlot | null>(null);

  const profileQuery = useMyDoctorProfile();
  const clinicsQuery = useClinics();
  const slotsQuery = useMySlots();
  const createMutation = useCreateSlot();
  const deleteMutation = useDeleteSlot();

  const profile = profileQuery.data;
  const assignedClinicIds = new Set(profile?.clinicIds ?? []);
  const assignedClinics = (clinicsQuery.data ?? []).filter((clinic) => clinic.isActive && assignedClinicIds.has(clinic.id));
  const clinicNames = new Map((clinicsQuery.data ?? []).map((clinic) => [clinic.id, clinic.name]));
  const slots = useMemo(
    () => [...(slotsQuery.data ?? [])].sort((a, b) => a.startAt.localeCompare(b.startAt)),
    [slotsQuery.data]
  );

  function addSlot(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!clinicId || !date || !startTime || !endTime) {
      toast.error("Choose a clinic, date and both times");
      return;
    }
    const startAt = toDateTime(date, startTime);
    const endAt = toDateTime(date, endTime);
    const duration = endAt.getTime() - startAt.getTime();
    if (startAt <= new Date()) {
      toast.error("Choose a future time");
      return;
    }
    if (duration < 15 * 60 * 1000 || duration > 4 * 60 * 60 * 1000) {
      toast.error("A slot must be between 15 minutes and 4 hours");
      return;
    }

    createMutation.mutate(
      { clinicId, startAt: startAt.toISOString(), endAt: endAt.toISOString() },
      {
        onSuccess: () => {
          toast.success("Availability saved to Medora");
          setDate("");
          setStartTime("");
          setEndTime("");
        },
        onError: (error) => toast.error(error.message),
      }
    );
  }

  function removeSlot() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Availability deleted from backend");
        setDeleteTarget(null);
      },
      onError: (error) => toast.error(error.message),
    });
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Schedule & availability" description="Your available slots are loaded from the backend. Creating or removing a slot immediately updates the live booking calendar." />

      <form onSubmit={addSlot} className="space-y-4 rounded-2xl border border-primary/20 bg-card p-5 shadow-sm">
        <div className="flex items-center gap-2"><CalendarClock className="size-5 text-primary" /><h2 className="font-bold text-foreground">Add availability</h2></div>
        {profileQuery.isLoading || clinicsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading your assigned clinics…</p>
        : profileQuery.isError ? <p className="text-sm text-destructive">{profileQuery.error.message}</p>
        : clinicsQuery.isError ? <p className="text-sm text-destructive">{clinicsQuery.error.message}</p>
        : assignedClinics.length === 0 ? <p className="text-sm text-muted-foreground">No active assigned clinic is available. Your admin must assign an active clinic to your doctor profile before you can create slots.</p>
        : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="space-y-1.5 text-xs font-semibold">Clinic
                <Select value={clinicId} onValueChange={(value) => setClinicId(value ?? "")}>
                  <SelectTrigger><SelectValue placeholder="Choose clinic" /></SelectTrigger>
                  <SelectContent>{assignedClinics.map((clinic) => <SelectItem key={clinic.id} value={clinic.id}>{clinic.name} · {clinic.city}</SelectItem>)}</SelectContent>
                </Select>
              </label>
              <label className="space-y-1.5 text-xs font-semibold">Date
                <Input required type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => setDate(event.target.value)} />
              </label>
              <label className="space-y-1.5 text-xs font-semibold">Start time
                <Input required type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
              </label>
              <label className="space-y-1.5 text-xs font-semibold">End time
                <Input required type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} />
              </label>
            </div>
            <p className="text-xs text-muted-foreground">Times are converted to ISO timestamps from your device's local timezone. The backend validates overlaps and the 15-minute to 4-hour duration rule.</p>
            <div className="flex justify-end"><Button type="submit" disabled={createMutation.isPending || assignedClinics.length === 0}><Plus /> {createMutation.isPending ? "Saving…" : "Save availability"}</Button></div>
          </>
        )}
      </form>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-5 py-4"><h2 className="font-bold text-foreground">Your availability slots</h2><p className="text-xs text-muted-foreground">{slots.length} records returned by GET /api/availability/me</p></div>
        {slotsQuery.isLoading ? <p className="p-8 text-center text-sm text-muted-foreground">Loading availability…</p>
        : slotsQuery.isError ? <p className="p-8 text-center text-sm text-destructive">{slotsQuery.error.message}</p>
        : slots.length === 0 ? <p className="p-10 text-center text-sm text-muted-foreground">No availability slots are saved on your doctor profile yet.</p>
        : (
          <div className="divide-y divide-border">
            {slots.map((slot) => (
              <article key={slot.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-foreground">{formatDate(slot.startAt)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatTime(slot.startAt)}–{formatTime(slot.endAt)} · {clinicNames.get(slot.clinicId) ?? "Clinic name unavailable"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={slot.status} />
                  {slot.status === "AVAILABLE" && new Date(slot.startAt) > new Date() ? (
                    <Button type="button" size="sm" variant="outline" onClick={() => setDeleteTarget(slot)} disabled={deleteMutation.isPending}><Trash2 /> Remove</Button>
                  ) : <span className="text-xs text-muted-foreground">Not removable</span>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="Remove this availability slot?"
        description={deleteTarget ? `${formatDate(deleteTarget.startAt)} · ${formatTime(deleteTarget.startAt)}–${formatTime(deleteTarget.endAt)} will be deleted from the backend.` : ""}
        confirmLabel="Remove slot"
        destructive
        onConfirm={removeSlot}
      />
    </div>
  );
}
