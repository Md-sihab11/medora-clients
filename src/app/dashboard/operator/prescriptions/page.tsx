"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { CalendarClock, FileText, Pill, Plus, Trash2, X } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Medicine = {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes?: string;
};

type PrescriptionRecord = {
  id: string;
  patientName: string;
  date: string;
  diagnosis: string;
  followUp: string;
  medicines: Medicine[];
};

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with the prescriptions API.
 */
const SAMPLE_PRESCRIPTIONS: PrescriptionRecord[] = [
  {
    id: "RX-2207",
    patientName: "Nusrat Jahan",
    date: "2026-12-12",
    diagnosis: "Essential hypertension (stage 1) with stress-related palpitations",
    followUp: "2027-01-16",
    medicines: [
      {
        name: "Amlodipine 5 mg",
        dosage: "1 tablet",
        frequency: "Once daily (morning)",
        duration: "30 days",
      },
      {
        name: "Bisoprolol 2.5 mg",
        dosage: "1/2 tablet",
        frequency: "Twice daily",
        duration: "14 days",
      },
    ],
  },
  {
    id: "RX-2199",
    patientName: "Rafiqul Islam",
    date: "2026-12-08",
    diagnosis: "Stable angina — exertional chest pain, well controlled on medication",
    followUp: "2027-01-08",
    medicines: [
      {
        name: "Aspirin 75 mg",
        dosage: "1 tablet",
        frequency: "Once daily (after dinner)",
        duration: "90 days",
      },
      {
        name: "Isosorbide mononitrate 20 mg",
        dosage: "1 tablet",
        frequency: "Once daily (morning)",
        duration: "30 days",
      },
      {
        name: "Atorvastatin 20 mg",
        dosage: "1 tablet",
        frequency: "Once daily (night)",
        duration: "90 days",
      },
    ],
  },
  {
    id: "RX-2188",
    patientName: "Sadia Afrin",
    date: "2026-11-30",
    diagnosis: "Benign palpitations — normal ECG, reassurance given",
    followUp: "2026-12-28",
    medicines: [
      {
        name: "Magnesium oxide 250 mg",
        dosage: "1 tablet",
        frequency: "Once daily (night)",
        duration: "30 days",
      },
    ],
  },
];

const PATIENTS = [
  { id: "PT-1042", name: "Nusrat Jahan", age: 26 },
  { id: "PT-1039", name: "Rafiqul Islam", age: 54 },
  { id: "PT-1037", name: "Sadia Afrin", age: 31 },
  { id: "PT-1033", name: "Mahmudul Hasan", age: 45 },
  { id: "PT-1029", name: "Farhana Akter", age: 38 },
  { id: "PT-1025", name: "Tasnim Jahan", age: 29 },
];

const medicineSchema = z.object({
  name: z.string().trim().min(1, "Medicine name is required"),
  dosage: z.string().trim().min(1, "Dosage is required"),
  frequency: z.string().trim().min(1, "Frequency is required"),
  duration: z.string().trim().min(1, "Duration is required"),
  notes: z.string().trim().max(160, "Keep the note under 160 characters"),
});

const prescriptionSchema = z.object({
  patientId: z.string().min(1, "Select a patient"),
  diagnosis: z
    .string()
    .trim()
    .min(5, "Diagnosis must be at least 5 characters")
    .max(300, "Keep the diagnosis under 300 characters"),
  notes: z.string().trim().max(500, "Keep the notes under 500 characters"),
  followUpDate: z.string().min(1, "Set a follow-up date"),
  medicines: z.array(medicineSchema).min(1, "Add at least one medicine"),
});

type PrescriptionFormValues = z.infer<typeof prescriptionSchema>;

const EMPTY_MEDICINE: PrescriptionFormValues["medicines"][number] = {
  name: "",
  dosage: "",
  frequency: "",
  duration: "",
  notes: "",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function OperatorPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState(SAMPLE_PRESCRIPTIONS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PrescriptionFormValues>({
    resolver: zodResolver(prescriptionSchema),
    defaultValues: {
      patientId: "",
      diagnosis: "",
      notes: "",
      followUpDate: "",
      medicines: [{ ...EMPTY_MEDICINE }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "medicines",
  });

  const selectedPatientId = watch("patientId");

  const closeDialog = (open: boolean) => {
    setDialogOpen(open);
    if (!open && !submitting) reset();
  };

  const onSubmit = (values: PrescriptionFormValues) => {
    setSubmitting(true);

    const patient = PATIENTS.find((entry) => entry.id === values.patientId);
    const newPrescription: PrescriptionRecord = {
      id: `RX-${2210 + prescriptions.length}`,
      patientName: patient?.name ?? "Patient",
      date: new Date().toISOString().slice(0, 10),
      diagnosis: values.diagnosis,
      followUp: values.followUpDate,
      medicines: values.medicines,
    };

    setPrescriptions((prev) => [newPrescription, ...prev]);
    setSubmitting(false);
    reset();
    setDialogOpen(false);
    toast.success("Prescription issued", {
      description: `${newPrescription.id} sent to ${newPrescription.patientName} and added to their record.`,
    });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Prescriptions"
        description="Issue digital prescriptions with dosage instructions, then review everything you have written before."
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus />
            New prescription
          </Button>
        }
      />

      {prescriptions.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No prescriptions written yet"
          description="Use “New prescription” to write your first one — patients receive it instantly in their Medora record."
        />
      ) : (
        <div className="space-y-4">
          {prescriptions.map((prescription) => (
            <article
              key={prescription.id}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-foreground">
                      {prescription.patientName}
                    </h2>
                    <span className="text-xs font-bold text-primary">
                      {prescription.id}
                    </span>
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>Issued {formatDate(prescription.date)}</span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="size-3.5" />
                      Follow-up {formatDate(prescription.followUp)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Pill className="size-3.5" />
                      {prescription.medicines.length} medicine
                      {prescription.medicines.length > 1 ? "s" : ""}
                    </span>
                  </p>
                  <p className="mt-2 text-sm leading-6 text-foreground">
                    <span className="font-bold">Diagnosis: </span>
                    {prescription.diagnosis}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    toast.info("Prescription detail", {
                      description: `Opening ${prescription.id} — full detail view arrives in phase 2.`,
                    })
                  }
                >
                  <FileText />
                  View
                </Button>
              </div>

              <ul className="mt-4 grid gap-2 border-t border-border pt-4 sm:grid-cols-2">
                {prescription.medicines.map((medicine) => (
                  <li
                    key={medicine.name}
                    className="flex items-start gap-2 rounded-xl bg-muted/50 px-3.5 py-2.5 text-xs"
                  >
                    <Pill className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    <span>
                      <span className="block font-bold text-foreground">
                        {medicine.name}
                      </span>
                      <span className="text-muted-foreground">
                        {medicine.dosage} · {medicine.frequency} ·{" "}
                        {medicine.duration}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}

      {/* New prescription dialog */}
      <Dialog open={dialogOpen} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Write a prescription</DialogTitle>
            <DialogDescription>
              Select the patient, describe the diagnosis and add every medicine
              with its dosage instructions.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="max-h-[55vh] space-y-4 overflow-y-auto pr-1">
              {/* Patient */}
              <div>
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Patient
                </span>
                <Select
                  value={selectedPatientId}
                  onValueChange={(value) =>
                    setValue("patientId", value as string, {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger className="w-full" aria-label="Select patient">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PATIENTS.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.name} · {patient.age} yrs
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.patientId ? (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600">
                    {errors.patientId.message}
                  </p>
                ) : null}
              </div>

              {/* Diagnosis */}
              <div>
                <label
                  htmlFor="rx-diagnosis"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
                >
                  Diagnosis
                </label>
                <Textarea
                  id="rx-diagnosis"
                  rows={2}
                  placeholder="e.g. Essential hypertension (stage 1), BP 148/92 mmHg"
                  aria-invalid={Boolean(errors.diagnosis)}
                  {...register("diagnosis")}
                />
                {errors.diagnosis ? (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600">
                    {errors.diagnosis.message}
                  </p>
                ) : null}
              </div>

              {/* Medicine rows */}
              <div>
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Medicines
                </span>
                <div className="space-y-3">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="rounded-xl border border-border bg-muted/30 p-3.5"
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-primary">
                          Medicine {index + 1}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={fields.length === 1}
                          onClick={() => remove(index)}
                          aria-label={`Remove medicine ${index + 1}`}
                        >
                          <Trash2 />
                          Remove
                        </Button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor={`medicine-name-${index}`}
                            className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                          >
                            Medicine name
                          </label>
                          <Input
                            id={`medicine-name-${index}`}
                            type="text"
                            placeholder="e.g. Amlodipine 5 mg"
                            aria-invalid={Boolean(errors.medicines?.[index]?.name)}
                            {...register(`medicines.${index}.name`)}
                          />
                          {errors.medicines?.[index]?.name ? (
                            <p className="mt-1.5 text-xs font-semibold text-rose-600">
                              {errors.medicines[index].name?.message}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            htmlFor={`medicine-dosage-${index}`}
                            className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                          >
                            Dosage
                          </label>
                          <Input
                            id={`medicine-dosage-${index}`}
                            type="text"
                            placeholder="e.g. 1 tablet"
                            aria-invalid={Boolean(errors.medicines?.[index]?.dosage)}
                            {...register(`medicines.${index}.dosage`)}
                          />
                          {errors.medicines?.[index]?.dosage ? (
                            <p className="mt-1.5 text-xs font-semibold text-rose-600">
                              {errors.medicines[index].dosage?.message}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            htmlFor={`medicine-frequency-${index}`}
                            className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                          >
                            Frequency
                          </label>
                          <Input
                            id={`medicine-frequency-${index}`}
                            type="text"
                            placeholder="e.g. Twice daily"
                            aria-invalid={Boolean(
                              errors.medicines?.[index]?.frequency
                            )}
                            {...register(`medicines.${index}.frequency`)}
                          />
                          {errors.medicines?.[index]?.frequency ? (
                            <p className="mt-1.5 text-xs font-semibold text-rose-600">
                              {errors.medicines[index].frequency?.message}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            htmlFor={`medicine-duration-${index}`}
                            className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                          >
                            Duration
                          </label>
                          <Input
                            id={`medicine-duration-${index}`}
                            type="text"
                            placeholder="e.g. 30 days"
                            aria-invalid={Boolean(
                              errors.medicines?.[index]?.duration
                            )}
                            {...register(`medicines.${index}.duration`)}
                          />
                          {errors.medicines?.[index]?.duration ? (
                            <p className="mt-1.5 text-xs font-semibold text-rose-600">
                              {errors.medicines[index].duration?.message}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            htmlFor={`medicine-notes-${index}`}
                            className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                          >
                            Note (optional)
                          </label>
                          <Input
                            id={`medicine-notes-${index}`}
                            type="text"
                            placeholder="e.g. Take after food"
                            {...register(`medicines.${index}.notes`)}
                          />
                          {errors.medicines?.[index]?.notes ? (
                            <p className="mt-1.5 text-xs font-semibold text-rose-600">
                              {errors.medicines[index].notes?.message}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => append({ ...EMPTY_MEDICINE })}
                >
                  <Plus />
                  Add medicine
                </Button>
              </div>

              {/* Notes + follow-up */}
              <div className="grid gap-3 sm:grid-cols-[1.6fr_1fr]">
                <div>
                  <label
                    htmlFor="rx-notes"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Advice / notes (optional)
                  </label>
                  <Textarea
                    id="rx-notes"
                    rows={2}
                    placeholder="e.g. Walk 30 minutes daily, reduce salt, return if dizziness persists"
                    {...register("notes")}
                  />
                  {errors.notes ? (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600">
                      {errors.notes.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="rx-follow-up"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Follow-up date
                  </label>
                  <Input
                    id="rx-follow-up"
                    type="date"
                    aria-invalid={Boolean(errors.followUpDate)}
                    {...register("followUpDate")}
                  />
                  {errors.followUpDate ? (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600">
                      {errors.followUpDate.message}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <DialogFooter className="mt-4 sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => closeDialog(false)}
                disabled={submitting}
              >
                <X />
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                Issue prescription
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
