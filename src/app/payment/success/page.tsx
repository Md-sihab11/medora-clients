import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ArrowRight, CalendarCheck, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Payment Successful",
  robots: { index: false },
};

export default function PaymentSuccessPage() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-5 py-20 text-center sm:px-8">
      <span className="flex size-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
        <CheckCircle2 className="size-10" strokeWidth={2.2} />
      </span>

      <h1 className="mt-7 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Payment confirmed
      </h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
        Your appointment is secured. A receipt has been attached to your
        payment history and the specialist has been notified.
      </p>

      <div className="mt-8 rounded-2xl border border-border bg-card p-5 text-left shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          What happens next
        </p>
        <ul className="mt-3 space-y-2.5 text-sm leading-6 text-muted-foreground">
          <li className="flex gap-2.5">
            <CalendarCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            Your slot is locked — it can no longer be booked by anyone else.
          </li>
          <li className="flex gap-2.5">
            <FileText className="mt-0.5 size-4 shrink-0 text-primary" />
            Join link or clinic address is available on the appointment page.
          </li>
        </ul>
      </div>

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard/patient/appointments"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
        >
          View my appointments
          <ArrowRight className="size-4" />
        </Link>
        <Link
          href="/dashboard/patient/payments"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-bold text-foreground transition hover:border-primary/40"
        >
          Open receipts
        </Link>
      </div>
    </section>
  );
}
