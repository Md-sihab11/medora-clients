"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CalendarCheck, LoaderCircle, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatFee } from "@/components/doctors/doctor-card";
import { useAvailableSlots } from "@/lib/hooks/doctors";
import { useBookAppointment } from "@/lib/hooks/appointments";
import { useCheckout } from "@/lib/hooks/payments";
import { useAuth } from "@/providers/auth-provider";

type BookingPanelProps = {
  doctorId: string;
  consultationFee: number;
  clinics: Array<{ id: string; name: string }>;
};

function formatSlotDate(value: string): string {
  return new Date(value).toLocaleString("en-BD", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
}

export function BookingPanel({
  doctorId,
  consultationFee,
  clinics,
}: BookingPanelProps) {
  const { user } = useAuth();
  const dateRange = useMemo(() => {
    const from = new Date();
    const to = new Date(from.getTime() + 45 * 24 * 60 * 60 * 1000);
    return { from: from.toISOString(), to: to.toISOString() };
  }, []);

  const slotsQuery = useAvailableSlots({ doctorId, ...dateRange });
  const slots = useMemo(
    () =>
      [...(slotsQuery.data ?? [])].sort(
        (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
      ),
    [slotsQuery.data]
  );

  const booking = useBookAppointment();
  const checkout = useCheckout();

  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [reason, setReason] = useState("");
  const [bookedAppointmentId, setBookedAppointmentId] = useState<string | null>(null);

  useEffect(() => {
    const selectedStillAvailable = slots.some((slot) => slot.id === selectedSlotId);
    if (slots.length > 0 && !selectedStillAvailable) {
      setSelectedSlotId(slots[0].id);
    } else if (slots.length === 0 && selectedSlotId) {
      setSelectedSlotId("");
    }
  }, [selectedSlotId, slots]);

  const clinicNames = new Map(clinics.map((clinic) => [clinic.id, clinic.name]));

  function handleBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) {
      toast.error("Please sign in as a patient before booking.");
      return;
    }

    if (user.role !== "PATIENT") {
      toast.error("Only patient accounts can book appointments.");
      return;
    }

    if (!selectedSlotId) {
      toast.error("Please select an available time slot.");
      return;
    }

    if (reason.trim().length < 5) {
      toast.error("Please describe your reason in at least 5 characters.");
      return;
    }

    booking.mutate(
      { slotId: selectedSlotId, reason: reason.trim() },
      {
        onSuccess: (appointment) => {
          setBookedAppointmentId(appointment.id);
          toast.success("Appointment booked successfully.");
        },
        onError: (error) => toast.error(error.message),
      }
    );
  }

  return (
    <aside className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Book an appointment
        </h2>
        <Wallet className="size-4 text-primary" />
      </div>

      <dl className="mt-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-sm text-muted-foreground">Consultation fee</dt>
          <dd className="text-sm font-bold text-foreground">
            {formatFee(consultationFee)}
          </dd>
        </div>

      </dl>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
        <span className="text-sm font-bold text-foreground">Consultation amount</span>
        <span className="text-xl font-extrabold text-primary">
          {formatFee(consultationFee)}
        </span>
      </div>

      {bookedAppointmentId ? (
        <div className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-sm font-bold text-primary">
            Your appointment is booked.
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            You can continue to secure payment or view the appointment in your dashboard.
          </p>
          <Button
            type="button"
            onClick={() => checkout.mutate(bookedAppointmentId, {
              onError: (error) => toast.error(error.message),
            })}
            disabled={checkout.isPending}
            className="mt-3 h-11 w-full rounded-full text-sm font-bold"
          >
            {checkout.isPending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Wallet className="size-4" />
            )}
            Continue to payment
          </Button>
          <Link
            href="/dashboard/patient/appointments"
            className="mt-3 block text-center text-xs font-bold text-primary hover:underline"
          >
            View my appointments
          </Link>
        </div>
      ) : (
        <form onSubmit={handleBooking} className="mt-5 space-y-3">
          <div>
            <label htmlFor="booking-slot" className="mb-1.5 block text-xs font-bold text-muted-foreground">
              Choose an available time
            </label>

            {slotsQuery.isLoading ? (
              <div className="flex h-11 items-center gap-2 rounded-lg border border-border px-3 text-sm text-muted-foreground">
                <LoaderCircle className="size-4 animate-spin" />
                Checking available times...
              </div>
            ) : slotsQuery.isError ? (
              <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs leading-5 text-destructive">
                {slotsQuery.error instanceof Error ? slotsQuery.error.message : "Available times could not be loaded."} Please refresh this page and try again.
              </p>
            ) : slots.length > 0 ? (
              <select
                id="booking-slot"
                value={selectedSlotId}
                onChange={(event) => setSelectedSlotId(event.target.value)}
                className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                required
              >
                {slots.map((slot) => (
                  <option key={slot.id} value={slot.id}>
                    {formatSlotDate(slot.startAt)} · {clinicNames.get(slot.clinicId) ?? "Clinic"}
                  </option>
                ))}
              </select>
            ) : (
              <div className="space-y-3 rounded-lg border border-dashed border-border p-3">
                <p className="text-xs leading-5 text-muted-foreground">
                  No bookable dates are available for this doctor in the next 45 days. Patients can select only dates and times the doctor has published. A doctor must add availability from the Doctor Dashboard before appointments can be booked.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => void slotsQuery.refetch()}
                  disabled={slotsQuery.isFetching}
                >
                  {slotsQuery.isFetching ? "Checking availability…" : "Refresh available dates"}
                </Button>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="booking-reason" className="mb-1.5 block text-xs font-bold text-muted-foreground">
              Reason for visit
            </label>
            <textarea
              id="booking-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              minLength={5}
              maxLength={1000}
              rows={3}
              required
              placeholder="Briefly describe why you need this consultation..."
              className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          {!user ? (
            <Link
              href={"/login?next=" + encodeURIComponent("/doctors/" + doctorId)}
              className="flex h-12 w-full items-center justify-center rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
            >
              Sign in to book
            </Link>
          ) : user.role === "PATIENT" ? (
            <Button
              type="submit"
              disabled={booking.isPending || slots.length === 0 || !selectedSlotId}
              className="h-12 w-full rounded-full text-sm font-bold"
            >
              {booking.isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <CalendarCheck className="size-4" />
              )}
              {booking.isPending ? "Booking..." : "Book selected slot"}
            </Button>
          ) : (
            <p className="rounded-lg bg-muted p-3 text-center text-xs leading-5 text-muted-foreground">
              Please use a patient account to book an appointment.
            </p>
          )}
        </form>
      )}

      <Link
        href="/ai-assistant"
        className="mt-3 flex h-11 items-center justify-center gap-2 rounded-full border border-border text-sm font-bold text-foreground transition duration-300 hover:border-primary/40 hover:text-primary"
      >
        <Sparkles className="size-4 text-primary" />
        Ask AI assistant
      </Link>

      <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
        Your selected slot is confirmed by the backend. Payment is verified separately by Stripe.
      </p>
    </aside>
  );
}
