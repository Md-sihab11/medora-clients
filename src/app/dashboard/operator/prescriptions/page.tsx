"use client";

import { useState } from "react";
import { toast } from "sonner";
import { FileText, Pill, Plus, X } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMyAppointments } from "@/lib/hooks/appointments";
import { useCreatePrescription } from "@/lib/hooks/practice";
import type { Appointment } from "@/lib/types";

type MedicineDraft = {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
};
const EMPTY_MEDICINE: MedicineDraft = { name: "", dosage: "", frequency: "", duration: "", instructions: "" };
function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}
function formatDate(value: string) {
  return new Date(value).toLocaleString("en-BD", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function OperatorPrescriptionsPage() {
  const appointmentsQuery = useMyAppointments();
  const createMutation = useCreatePrescription();
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [diagnosisNotes, setDiagnosisNotes] = useState("");
  const [advice, setAdvice] = useState("");
  const [medicines, setMedicines] = useState<MedicineDraft[]>([{ ...EMPTY_MEDICINE }]);
  const [createdThisSession, setCreatedThisSession] = useState<string[]>([]);

  const completed = (appointmentsQuery.data ?? []).filter((appointment) => appointment.status === "COMPLETED");

  function closeForm() {
    setSelected(null);
    setDiagnosisNotes("");
    setAdvice("");
    setMedicines([{ ...EMPTY_MEDICINE }]);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    if (diagnosisNotes.trim().length < 2) {
      toast.error("Add diagnosis notes before saving");
      return;
    }
    if (medicines.some((medicine) => !medicine.name.trim() || !medicine.dosage.trim() || !medicine.frequency.trim() || !medicine.duration.trim())) {
      toast.error("Complete all required medicine fields or remove the empty medicine");
      return;
    }

    createMutation.mutate(
      {
        appointmentId: selected.id,
        diagnosisNotes: diagnosisNotes.trim(),
        medicines: medicines.map((medicine) => ({
          name: medicine.name.trim(),
          dosage: medicine.dosage.trim(),
          frequency: medicine.frequency.trim(),
          duration: medicine.duration.trim(),
          instructions: medicine.instructions.trim(),
        })),
        advice: advice.trim(),
      },
      {
        onSuccess: () => {
          toast.success("Prescription saved to backend");
          setCreatedThisSession((previous) => [...previous, selected.id]);
          closeForm();
        },
        onError: (error) => toast.error(error.message),
      }
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Prescriptions" description="Create a prescription only for one of your completed appointments. The prescription is saved by the backend and attached to that appointment." />

      {selected ? (
        <form onSubmit={submit} className="space-y-5 rounded-2xl border border-primary/20 bg-card p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="font-bold text-foreground">New prescription</h2><p className="mt-1 text-xs text-muted-foreground">{selected.patient?.name ?? "Patient name unavailable"} · {compactId(selected.id)}</p></div>
            <Button type="button" size="icon" variant="ghost" onClick={closeForm}><X /></Button>
          </div>

          <label className="block space-y-1.5 text-xs font-semibold">Diagnosis notes
            <Textarea required minLength={2} maxLength={2000} rows={3} value={diagnosisNotes} onChange={(event) => setDiagnosisNotes(event.target.value)} placeholder="Enter diagnosis and consultation notes…" />
          </label>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3"><h3 className="inline-flex items-center gap-2 text-sm font-bold"><Pill className="size-4" /> Medicines</h3><Button type="button" variant="outline" size="sm" disabled={medicines.length >= 30} onClick={() => setMedicines((previous) => [...previous, { ...EMPTY_MEDICINE }])}><Plus /> Add medicine</Button></div>
            {medicines.map((medicine, index) => (
              <div key={index} className="space-y-3 rounded-xl border border-border p-4">
                <div className="flex items-center justify-between gap-3"><p className="text-xs font-bold text-muted-foreground">Medicine {index + 1}</p>{medicines.length > 1 ? <Button type="button" variant="ghost" size="icon" onClick={() => setMedicines((previous) => previous.filter((_, itemIndex) => itemIndex !== index))}><X /></Button> : null}</div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="space-y-1.5 text-xs font-semibold">Medicine name<Input required maxLength={120} value={medicine.name} onChange={(event) => setMedicines((previous) => previous.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item))} /></label>
                  <label className="space-y-1.5 text-xs font-semibold">Dosage<Input required maxLength={80} value={medicine.dosage} onChange={(event) => setMedicines((previous) => previous.map((item, itemIndex) => itemIndex === index ? { ...item, dosage: event.target.value } : item))} /></label>
                  <label className="space-y-1.5 text-xs font-semibold">Frequency<Input required maxLength={100} value={medicine.frequency} onChange={(event) => setMedicines((previous) => previous.map((item, itemIndex) => itemIndex === index ? { ...item, frequency: event.target.value } : item))} /></label>
                  <label className="space-y-1.5 text-xs font-semibold">Duration<Input required maxLength={80} value={medicine.duration} onChange={(event) => setMedicines((previous) => previous.map((item, itemIndex) => itemIndex === index ? { ...item, duration: event.target.value } : item))} /></label>
                </div>
                <label className="block space-y-1.5 text-xs font-semibold">Instructions (optional)<Input maxLength={300} value={medicine.instructions} onChange={(event) => setMedicines((previous) => previous.map((item, itemIndex) => itemIndex === index ? { ...item, instructions: event.target.value } : item))} /></label>
              </div>
            ))}
          </div>

          <label className="block space-y-1.5 text-xs font-semibold">Advice (optional)
            <Textarea maxLength={2000} rows={3} value={advice} onChange={(event) => setAdvice(event.target.value)} placeholder="Follow-up guidance and advice…" />
          </label>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={closeForm}>Cancel</Button><Button type="submit" disabled={createMutation.isPending}><FileText /> {createMutation.isPending ? "Saving…" : "Save prescription"}</Button></div>
        </form>
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-5 py-4"><h2 className="font-bold">Completed appointments</h2><p className="text-xs text-muted-foreground">Only completed appointments from your backend account can receive a prescription.</p></div>
        {appointmentsQuery.isLoading ? <p className="p-8 text-center text-sm text-muted-foreground">Loading completed appointments…</p>
        : appointmentsQuery.isError ? <p className="p-8 text-center text-sm text-destructive">{appointmentsQuery.error.message}</p>
        : completed.length === 0 ? <p className="p-10 text-center text-sm text-muted-foreground">No completed appointments are available for prescription creation.</p>
        : <div className="divide-y divide-border">
          {completed.map((appointment) => {
            const created = createdThisSession.includes(appointment.id);
            return <article key={appointment.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div><p className="text-sm font-bold text-foreground">{appointment.patient?.name ?? "Patient name unavailable"}</p><p className="mt-1 text-xs text-muted-foreground">{compactId(appointment.id)} · {formatDate(appointment.startAt)}</p></div>
              {created ? <span className="text-xs font-semibold text-emerald-600">Prescription saved this session</span> : <Button type="button" size="sm" onClick={() => setSelected(appointment)} disabled={createMutation.isPending}>Write prescription</Button>}
            </article>;
          })}
        </div>}
      </section>
      <p className="text-xs text-muted-foreground">The current API supports creating a prescription but does not provide a doctor-side prescription listing endpoint. This page therefore shows completed appointments to work from, not a fabricated prescription history.</p>
    </div>
  );
}
