"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  CalendarClock,
  Download,
  FileText,
  Pill,
  Stethoscope,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Medicine = {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
};

type Prescription = {
  id: string;
  doctorName: string;
  department: string;
  date: string;
  diagnosis: string;
  followUp: string;
  medicines: Medicine[];
};

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with live React Query hooks.
 */
const SAMPLE_PRESCRIPTIONS: Prescription[] = [
  {
    id: "RX-2207",
    doctorName: "Dr. Farhana Rahman",
    department: "Cardiology",
    date: "2026-12-12",
    diagnosis: "Essential hypertension (stage 1) with stress-related palpitations",
    followUp: "2027-01-16",
    medicines: [
      {
        name: "Amlodipine 5 mg",
        dosage: "1 tablet",
        frequency: "Once daily (morning, after breakfast)",
        duration: "30 days",
      },
      {
        name: "Atorvastatin 10 mg",
        dosage: "1 tablet",
        frequency: "Once daily (night)",
        duration: "90 days",
      },
      {
        name: "Bisoprolol 2.5 mg",
        dosage: "1/2 tablet",
        frequency: "Twice daily (morning & evening)",
        duration: "14 days",
      },
    ],
  },
  {
    id: "RX-2198",
    doctorName: "Dr. Imrul Kayes",
    department: "Dermatology",
    date: "2026-12-05",
    diagnosis: "Mild contact dermatitis on both palms, triggered by detergent use",
    followUp: "2026-12-26",
    medicines: [
      {
        name: "Cetirizine 10 mg",
        dosage: "1 tablet",
        frequency: "Once daily (night)",
        duration: "10 days",
      },
      {
        name: "Hydrocortisone 1% cream",
        dosage: "Thin layer",
        frequency: "Twice daily on affected area",
        duration: "7 days",
      },
      {
        name: "Calamine lotion",
        dosage: "Apply gently",
        frequency: "As needed for itching",
        duration: "14 days",
      },
    ],
  },
  {
    id: "RX-2185",
    doctorName: "Dr. Nabila Chowdhury",
    department: "Gynecology",
    date: "2026-11-28",
    diagnosis: "Iron-deficiency anaemia (Hb 10.2 g/dL) with fatigue",
    followUp: "2027-01-05",
    medicines: [
      {
        name: "Ferrous sulfate 200 mg",
        dosage: "1 tablet",
        frequency: "Twice daily (after meals)",
        duration: "60 days",
      },
      {
        name: "Folic acid 5 mg",
        dosage: "1 tablet",
        frequency: "Once daily (morning)",
        duration: "60 days",
      },
      {
        name: "Vitamin D3 50,000 IU",
        dosage: "1 capsule",
        frequency: "Once weekly (Friday)",
        duration: "8 weeks",
      },
    ],
  },
];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function PatientPrescriptionsPage() {
  const [prescriptions] = useState(SAMPLE_PRESCRIPTIONS);

  const handleDownload = (prescription: Prescription) => {
    toast.success("Prescription downloaded", {
      description: `${prescription.id} from ${prescription.doctorName} saved as PDF.`,
    });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="My prescriptions"
        description="Every medicine a specialist has prescribed for you — dosage, frequency and follow-up dates in one place."
      />

      {prescriptions.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No prescriptions yet"
          description="Once a consultation is completed, the specialist's prescription and instructions appear here — downloadable and permanently attached to your record."
          action={{ label: "Browse specialists", href: "/doctors" }}
        />
      ) : (
        <div className="space-y-6">
          {prescriptions.map((prescription) => (
            <article
              key={prescription.id}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-extrabold text-foreground">
                      {prescription.doctorName}
                    </h2>
                    <span className="text-xs font-bold text-primary">
                      {prescription.department}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {prescription.id} · Issued {formatDate(prescription.date)}
                  </p>
                  <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-foreground">
                    <Stethoscope className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>
                      <span className="font-bold">Diagnosis: </span>
                      {prescription.diagnosis}
                    </span>
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                    <CalendarClock className="size-3.5" />
                    Follow-up: {formatDate(prescription.followUp)}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDownload(prescription)}
                >
                  <Download />
                  Download PDF
                </Button>
              </div>

              <div className="mt-5">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Medicines
                </h3>
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Medicine
                      </TableHead>
                      <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Dosage
                      </TableHead>
                      <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Frequency
                      </TableHead>
                      <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Duration
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {prescription.medicines.map((medicine) => (
                      <TableRow key={medicine.name}>
                        <TableCell className="font-bold text-foreground">
                          {medicine.name}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {medicine.dosage}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {medicine.frequency}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {medicine.duration}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="flex items-center gap-2 text-xs leading-5 text-muted-foreground">
        <FileText className="size-3.5 shrink-0" />
        Keep taking medicines for their full duration unless the specialist
        advises otherwise. Bring this record to your next in-person visit.
      </p>
    </div>
  );
}
