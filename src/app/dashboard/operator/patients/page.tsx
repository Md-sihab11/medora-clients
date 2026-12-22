"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Check, Search, Users, X } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type AppointmentStatus = "BOOKED" | "COMPLETED" | "CANCELLED";
type AppointmentMode = "VIDEO" | "IN_PERSON";

type QueueEntry = {
  id: string;
  patientName: string;
  age: number;
  sex: "Male" | "Female";
  date: string;
  time: string;
  mode: AppointmentMode;
  status: AppointmentStatus;
  reason: string;
};

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with the appointments API.
 */
const SAMPLE_QUEUE: QueueEntry[] = [
  {
    id: "APT-1051",
    patientName: "Nusrat Jahan",
    age: 26,
    sex: "Female",
    date: "2026-12-22",
    time: "10:30 AM",
    mode: "VIDEO",
    status: "BOOKED",
    reason: "Follow-up: blood pressure review",
  },
  {
    id: "APT-1052",
    patientName: "Rafiqul Islam",
    age: 54,
    sex: "Male",
    date: "2026-12-22",
    time: "11:15 AM",
    mode: "IN_PERSON",
    status: "BOOKED",
    reason: "Chest tightness on exertion",
  },
  {
    id: "APT-1047",
    patientName: "Sadia Afrin",
    age: 31,
    sex: "Female",
    date: "2026-12-22",
    time: "12:00 PM",
    mode: "VIDEO",
    status: "BOOKED",
    reason: "Palpitations after caffeine",
  },
  {
    id: "APT-1039",
    patientName: "Mahmudul Hasan",
    age: 45,
    sex: "Male",
    date: "2026-12-22",
    time: "04:00 PM",
    mode: "IN_PERSON",
    status: "COMPLETED",
    reason: "ECG review and lipid report",
  },
  {
    id: "APT-1036",
    patientName: "Farhana Akter",
    age: 38,
    sex: "Female",
    date: "2026-12-22",
    time: "05:15 PM",
    mode: "VIDEO",
    status: "COMPLETED",
    reason: "Post-partum hypertension screening",
  },
  {
    id: "APT-1034",
    patientName: "Shakil Rahman",
    age: 62,
    sex: "Male",
    date: "2026-12-22",
    time: "06:00 PM",
    mode: "IN_PERSON",
    status: "CANCELLED",
    reason: "Routine check-up",
  },
  {
    id: "APT-1055",
    patientName: "Tasnim Jahan",
    age: 29,
    sex: "Female",
    date: "2026-12-23",
    time: "09:45 AM",
    mode: "VIDEO",
    status: "BOOKED",
    reason: "Palpitations during pregnancy",
  },
  {
    id: "APT-1056",
    patientName: "Imran Hossain",
    age: 41,
    sex: "Male",
    date: "2026-12-23",
    time: "11:30 AM",
    mode: "IN_PERSON",
    status: "BOOKED",
    reason: "Hypertension medication review",
  },
  {
    id: "APT-1044",
    patientName: "Rehana Parvin",
    age: 58,
    sex: "Female",
    date: "2026-12-21",
    time: "03:30 PM",
    mode: "VIDEO",
    status: "COMPLETED",
    reason: "Angina follow-up",
  },
];

type ConfirmTarget = {
  action: "COMPLETE" | "CANCEL";
  entry: QueueEntry;
};

export default function OperatorPatientsPage() {
  const [queue, setQueue] = useState(SAMPLE_QUEUE);
  const [selectedDate, setSelectedDate] = useState("2026-12-22");
  const [query, setQuery] = useState("");
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(null);

  const rows = queue.filter(
    (entry) =>
      entry.date === selectedDate &&
      entry.patientName.toLowerCase().includes(query.trim().toLowerCase())
  );

  const handleConfirm = () => {
    if (!confirmTarget) return;
    const { action, entry } = confirmTarget;

    setQueue((prev) =>
      prev.map((item) =>
        item.id === entry.id
          ? {
              ...item,
              status: action === "COMPLETE" ? "COMPLETED" : "CANCELLED",
            }
          : item
      )
    );
    setConfirmTarget(null);

    if (action === "COMPLETE") {
      toast.success("Consultation completed", {
        description: `${entry.patientName} (${entry.id}) marked as completed — the fee is added to this month's earnings.`,
      });
    } else {
      toast.success("Appointment cancelled", {
        description: `${entry.patientName} (${entry.id}) cancelled — the patient will be notified by SMS.`,
      });
    }
  };

  const confirmTitle =
    confirmTarget?.action === "COMPLETE"
      ? "Mark as completed?"
      : "Cancel this appointment?";

  const confirmDescription = confirmTarget
    ? confirmTarget.action === "COMPLETE"
      ? `Confirm that your consultation with ${confirmTarget.entry.patientName} at ${confirmTarget.entry.time} has finished. The ৳800 fee moves to your earnings.`
      : `${confirmTarget.entry.patientName}'s ${confirmTarget.entry.time} slot will be released and the patient notified by SMS.`
    : "";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Patient queue"
        description="Today's consultations at a glance — complete, cancel or jump straight into a prescription."
      />

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search patient name…"
            className="h-11 pl-10"
            aria-label="Search patients by name"
          />
        </div>
        <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Queue date
          <Input
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            className="h-11 w-44 font-normal normal-case tracking-normal text-foreground"
          />
        </label>
      </div>

      {/* Queue table */}
      {rows.length === 0 ? (
        <EmptyState
          icon={Users}
          title={
            query.trim()
              ? `No patients match “${query.trim()}”`
              : "No appointments on this date"
          }
          description={
            query.trim()
              ? "Try another name, or clear the search to see the full queue."
              : "Pick another date, or publish new availability so patients can book this day."
          }
          action={
            query.trim()
              ? undefined
              : { label: "Manage schedule", href: "/dashboard/operator/schedule" }
          }
        />
      ) : (
        <div className="rounded-2xl border border-border bg-card shadow-sm">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-extrabold text-foreground">
              {rows.length} patient{rows.length > 1 ? "s" : ""} in queue
            </h2>
            <p className="text-xs text-muted-foreground">
              Video and in-person consultations for the selected date
            </p>
          </div>

          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Patient
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Age / Sex
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Time
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Mode
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="pr-5 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="pl-5">
                    <span className="block text-sm font-bold text-foreground">
                      {entry.patientName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {entry.id} · {entry.reason}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {entry.age} / {entry.sex === "Male" ? "M" : "F"}
                  </TableCell>
                  <TableCell className="text-sm font-semibold text-foreground">
                    {entry.time}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {entry.mode === "VIDEO" ? "Video call" : "In-person"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={entry.status} />
                  </TableCell>
                  <TableCell className="pr-5">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {entry.status === "BOOKED" ? (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setConfirmTarget({ action: "COMPLETE", entry })
                            }
                          >
                            <Check />
                            Complete
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              setConfirmTarget({ action: "CANCEL", entry })
                            }
                          >
                            <X />
                            Cancel
                          </Button>
                        </>
                      ) : null}

                      {entry.status !== "CANCELLED" ? (
                        <Link
                          href="/dashboard/operator/prescriptions"
                          className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-primary transition hover:bg-primary/10"
                        >
                          Write prescription
                        </Link>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <ConfirmDialog
        open={confirmTarget !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmTarget(null);
        }}
        title={confirmTitle}
        description={confirmDescription}
        confirmLabel={
          confirmTarget?.action === "COMPLETE"
            ? "Yes, complete"
            : "Yes, cancel"
        }
        cancelLabel="Go back"
        destructive={confirmTarget?.action === "CANCEL"}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
