"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CalendarClock, Plus, Send, X } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Slot = {
  id: string;
  /**24-hour "HH:MM" */
  start: string;
  /**24-hour "HH:MM" */
  end: string;
};

const DAYS = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
] as const;

type Day = (typeof DAYS)[number];

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with the availability API.
 */
const INITIAL_AVAILABILITY: Record<Day, Slot[]> = {
  Saturday: [],
  Sunday: [
    { id: "sun-1", start: "09:00", end: "13:00" },
    { id: "sun-2", start: "17:00", end: "21:00" },
  ],
  Monday: [{ id: "mon-1", start: "10:00", end: "14:00" }],
  Tuesday: [
    { id: "tue-1", start: "09:00", end: "13:00" },
    { id: "tue-2", start: "15:00", end: "19:00" },
  ],
  Wednesday: [{ id: "wed-1", start: "16:00", end: "20:00" }],
  Thursday: [
    { id: "thu-1", start: "09:00", end: "13:00" },
    { id: "thu-2", start: "17:00", end: "21:00" },
  ],
  Friday: [],
};

function toMinutes(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function formatTime(value: string) {
  return formatMinutes(toMinutes(value));
}

function formatMinutes(total: number) {
  const hours24 = Math.floor(total / 60) % 24;
  const minutes = total % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(minutes).padStart(2, "0")} ${period}`;
}

/** Splits a time range into bookable one-hour (or remainder) slots. */
function generateSlots(range: Slot) {
  const start = toMinutes(range.start);
  const end = toMinutes(range.end);
  const slots: { key: string; start: number; end: number }[] = [];
  let cursor = start;

  while (cursor < end) {
    const next = Math.min(cursor + 60, end);
    slots.push({ key: `${range.id}-${cursor}`, start: cursor, end: next });
    cursor = next;
  }

  return slots;
}

export default function OperatorSchedulePage() {
  const [availability, setAvailability] =
    useState<Record<Day, Slot[]>>(INITIAL_AVAILABILITY);
  const [addingDay, setAddingDay] = useState<Day | null>(null);
  const [newStart, setNewStart] = useState("");
  const [newEnd, setNewEnd] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{
    day: Day;
    slot: Slot;
  } | null>(null);
  const [previewDate, setPreviewDate] = useState("2026-12-24");

  const totalSlots = DAYS.reduce(
    (sum, day) => sum + availability[day].length,
    0
  );

  const startAdd = (day: Day) => {
    setAddingDay(day);
    setNewStart("");
    setNewEnd("");
  };

  const cancelAdd = () => {
    setAddingDay(null);
    setNewStart("");
    setNewEnd("");
  };

  const handleAdd = (day: Day) => {
    if (!newStart || !newEnd) {
      toast.error("Pick both times", {
        description: "A slot needs a start and an end time.",
      });
      return;
    }
    if (toMinutes(newEnd) <= toMinutes(newStart)) {
      toast.error("Invalid time range", {
        description: "The end time must be later than the start time.",
      });
      return;
    }
    const duplicate = availability[day].some(
      (slot) => slot.start === newStart && slot.end === newEnd
    );
    if (duplicate) {
      toast.error("Slot already exists", {
        description: `${day} already has ${formatTime(newStart)} – ${formatTime(newEnd)}.`,
      });
      return;
    }

    setAvailability((prev) => ({
      ...prev,
      [day]: [
        ...prev[day],
        { id: `${day}-${newStart}-${newEnd}`, start: newStart, end: newEnd },
      ].sort((a, b) => toMinutes(a.start) - toMinutes(b.start)),
    }));
    toast.success("Slot added", {
      description: `${day} ${formatTime(newStart)} – ${formatTime(newEnd)} added to your draft availability.`,
    });
    cancelAdd();
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const { day, slot } = deleteTarget;

    setAvailability((prev) => ({
      ...prev,
      [day]: prev[day].filter((entry) => entry.id !== slot.id),
    }));
    setDeleteTarget(null);
    toast.success("Slot removed", {
      description: `${day} ${formatTime(slot.start)} – ${formatTime(slot.end)} removed from your draft.`,
    });
  };

  const handlePublish = () => {
    if (totalSlots === 0) {
      toast.error("Nothing to publish", {
        description: "Add at least one slot to your weekly availability first.",
      });
      return;
    }
    toast.success("Availability published", {
      description: `${totalSlots} weekly slots are now live and bookable by patients.`,
    });
  };

  // Preview: map the picked date onto the weekly template.
  const jsDay = new Date(`${previewDate}T00:00:00`).getDay();
  const previewDay = DAYS[(jsDay + 1) % 7] as Day;
  const previewSlots = availability[previewDay].flatMap(generateSlots);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Schedule & availability"
        description="Set the weekly hours patients can book, preview the generated time slots, then publish everything at once."
        actions={
          <Button onClick={handlePublish}>
            <Send />
            Publish availability
          </Button>
        }
      />

      {/* Weekly availability editor */}
      <section className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-base font-extrabold text-foreground">
              Weekly availability
            </h2>
            <p className="text-xs text-muted-foreground">
              {totalSlots} slots across {DAYS.filter((day) => availability[day].length > 0).length}{" "}
              working days · draft changes are saved as you go
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
            <CalendarClock className="size-3.5" />
            Times use Bangladesh Standard Time (GMT+6)
          </span>
        </div>

        <div className="divide-y divide-border">
          {DAYS.map((day) => (
            <div
              key={day}
              className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center"
            >
              <div className="w-full shrink-0 lg:w-44">
                <h3 className="text-sm font-bold text-foreground">{day}</h3>
                <p className="text-xs text-muted-foreground">
                  {availability[day].length === 0
                    ? "Not available"
                    : `${availability[day].length} slot${availability[day].length > 1 ? "s" : ""}`}
                </p>
              </div>

              <div className="flex flex-1 flex-wrap items-center gap-2">
                {availability[day].map((slot) => (
                  <span
                    key={slot.id}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 py-1.5 pr-1.5 pl-3 text-xs font-bold text-foreground"
                  >
                    {formatTime(slot.start)} – {formatTime(slot.end)}
                    <button
                      type="button"
                      aria-label={`Remove ${day} ${formatTime(slot.start)} slot`}
                      onClick={() => setDeleteTarget({ day, slot })}
                      className="rounded-full p-1 text-muted-foreground transition hover:text-destructive"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}

                {addingDay === day ? (
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <Input
                      type="time"
                      aria-label={`${day} slot start time`}
                      value={newStart}
                      onChange={(event) => setNewStart(event.target.value)}
                      className="h-8 w-32"
                    />
                    <span className="text-xs font-semibold text-muted-foreground">
                      to
                    </span>
                    <Input
                      type="time"
                      aria-label={`${day} slot end time`}
                      value={newEnd}
                      onChange={(event) => setNewEnd(event.target.value)}
                      className="h-8 w-32"
                    />
                    <Button size="sm" onClick={() => handleAdd(day)}>
                      Add
                    </Button>
                    <Button size="sm" variant="ghost" onClick={cancelAdd}>
                      Cancel
                    </Button>
                  </span>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => startAdd(day)}
                  >
                    <Plus />
                    Add slot
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Generated slot preview */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-foreground">
              Generated slot preview
            </h2>
            <p className="text-xs text-muted-foreground">
              Patients book these one-hour slots once availability is published
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Date
            <Input
              type="date"
              value={previewDate}
              onChange={(event) => setPreviewDate(event.target.value)}
              className="h-8 w-40 font-normal normal-case tracking-normal text-foreground"
            />
          </label>
        </div>

        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {previewDay} · {previewSlots.length} slot
          {previewSlots.length === 1 ? "" : "s"} generated
        </p>

        {previewSlots.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            No availability on {previewDay} — add a slot above to generate
            bookable times.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {previewSlots.map((slot) => (
              <div
                key={slot.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-extrabold text-foreground">
                    {formatMinutes(slot.start)} – {formatMinutes(slot.end)}
                  </p>
                  <p className="text-[11px] font-semibold text-muted-foreground">
                    {slot.end - slot.start} min session
                  </p>
                </div>
                <StatusBadge status="AVAILABLE" />
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Remove this slot?"
        description={
          deleteTarget
            ? `${deleteTarget.day} ${formatTime(deleteTarget.slot.start)} – ${formatTime(deleteTarget.slot.end)} will be removed from your draft availability.`
            : ""
        }
        confirmLabel="Remove slot"
        cancelLabel="Keep slot"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
