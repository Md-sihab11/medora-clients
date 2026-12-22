"use client";

import { CalendarClock, FileText, Pill } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { useMyPrescriptions } from "@/lib/hooks/practice";

function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}
function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function PatientPrescriptionsPage() {
  const prescriptionsQuery = useMyPrescriptions();
  const prescriptions = prescriptionsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="Prescriptions" description="Prescription records created by your doctor and retrieved from the Medora backend." />
      {prescriptionsQuery.isLoading ? <p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading prescriptions…</p>
      : prescriptionsQuery.isError ? <p className="rounded-xl border border-destructive/30 p-8 text-center text-sm text-destructive">{prescriptionsQuery.error.message}</p>
      : prescriptions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <FileText className="mx-auto size-9 text-muted-foreground" />
          <h2 className="mt-3 font-bold">No prescriptions yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">When a doctor creates a prescription for one of your completed appointments, it will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {prescriptions.map((prescription) => (
            <article key={prescription.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div><h2 className="font-bold">Prescription</h2><p className="mt-1 text-xs text-muted-foreground">Record {compactId(prescription.id)} · Appointment {compactId(prescription.appointmentId)}</p></div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"><CalendarClock className="size-3.5" />{formatDate(prescription.createdAt)}</span>
              </div>
              <div className="space-y-4 p-5">
                <div><p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Diagnosis / notes</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{prescription.diagnosisNotes}</p></div>
                <div>
                  <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground"><Pill className="size-3.5" /> Medicines</p>
                  {prescription.medicines.length === 0 ? <p className="text-sm text-muted-foreground">No medicines listed.</p> : (
                    <div className="overflow-x-auto rounded-xl border border-border">
                      <table className="w-full min-w-[560px] text-left text-sm">
                        <thead className="bg-muted/50 text-xs text-muted-foreground"><tr><th className="px-3 py-2">Medicine</th><th className="px-3 py-2">Dosage</th><th className="px-3 py-2">Frequency</th><th className="px-3 py-2">Duration</th></tr></thead>
                        <tbody>{prescription.medicines.map((medicine, index) => <tr key={`${medicine.name}-${index}`} className="border-t border-border"><td className="px-3 py-2 font-semibold">{medicine.name}</td><td className="px-3 py-2 text-muted-foreground">{medicine.dosage}</td><td className="px-3 py-2 text-muted-foreground">{medicine.frequency}</td><td className="px-3 py-2 text-muted-foreground">{medicine.duration}</td></tr>)}</tbody>
                      </table>
                    </div>
                  )}
                </div>
                {prescription.advice ? <div><p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Doctor's advice</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{prescription.advice}</p></div> : null}
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="text-xs text-muted-foreground">The backend currently returns prescription details but does not provide a PDF export endpoint. This page displays the saved record instead of generating a fake download.</p>
    </div>
  );
}
