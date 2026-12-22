"use client";

import Link from "next/link";
import { toast } from "sonner";
import { CalendarCheck, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatFee } from "@/components/doctors/doctor-card";

type BookingPanelProps = {
  doctorName: string;
  consultationFee: number;
};

/**
 * Sticky booking sidebar for the doctor profile.
 * Phase 1 only surfaces a toast — the real booking flow lands in phase 2.
 */
export function BookingPanel({ doctorName, consultationFee }: BookingPanelProps) {
  const platformFee = Math.round(consultationFee * 0.05);
  const total = consultationFee + platformFee;

  function handleBook() {
    toast("Booking flow connects in the next step", {
      description: `${doctorName} — slot selection and payment arrive with the booking API.`,
    });
  }

  return (
    <aside className="rounded-2xl border border-border bg-card p-6 shadow-sm lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Fee breakdown
        </h2>
        <Wallet className="size-4 text-primary" aria-hidden="true" />
      </div>

      <dl className="mt-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-sm text-muted-foreground">Consultation fee</dt>
          <dd className="text-sm font-bold text-foreground">
            {formatFee(consultationFee)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-sm text-muted-foreground">Platform fee (5%)</dt>
          <dd className="text-sm font-bold text-foreground">
            {formatFee(platformFee)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
        <span className="text-sm font-bold text-foreground">Total</span>
        <span className="text-xl font-extrabold text-primary">
          {formatFee(total)}
        </span>
      </div>

      <Button
        type="button"
        onClick={handleBook}
        className="mt-5 h-12 w-full rounded-full text-sm font-bold"
      >
        <CalendarCheck className="size-4" />
        Book appointment
      </Button>

      <Link
        href="/ai-assistant"
        className="mt-3 flex h-11 items-center justify-center gap-2 rounded-full border border-border text-sm font-bold text-foreground transition duration-300 hover:border-primary/40 hover:text-primary"
      >
        <Sparkles className="size-4 text-primary" />
        Ask AI assistant
      </Link>

      <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
        <ShieldCheck
          className="mt-0.5 size-3.5 shrink-0 text-primary"
          aria-hidden="true"
        />
        Pay securely in-app or at the chamber — never in cash directly to the
        doctor.
      </p>
    </aside>
  );
}
