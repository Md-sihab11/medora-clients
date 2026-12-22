import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarX2,
  LucideIcon,
  ShieldCheck,
  Wallet,
  XCircle,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Payment Result",
  robots: { index: false },
};

type ResultProps = {
  tone: "amber" | "rose";
  icon: LucideIcon;
  title: string;
  description: string;
  primary: { label: string; href: string };
};

function PaymentResult({ tone, icon: Icon, title, description, primary }: ResultProps) {
  const palette =
    tone === "amber"
      ? "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
      : "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400";

  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-5 py-20 text-center sm:px-8">
      <span
        className={`flex size-20 items-center justify-center rounded-full ${palette}`}
      >
        <Icon className="size-10" strokeWidth={2.2} />
      </span>

      <h1 className="mt-7 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
        {description}
      </p>

      <div className="mt-8 flex w-full items-start gap-3 rounded-2xl border border-border bg-card p-5 text-left shadow-sm">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
        <p className="text-sm leading-6 text-muted-foreground">
          No money was charged. Stripe holds nothing after an abandoned or
          failed checkout, and your appointment stays in its previous state
          until payment is confirmed by the signed webhook.
        </p>
      </div>

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link
          href={primary.href}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
        >
          {primary.label}
          <ArrowRight className="size-4" />
        </Link>
        <Link
          href="/doctors"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-bold text-foreground transition hover:border-primary/40"
        >
          <CalendarX2 className="size-4" />
          Pick another slot
        </Link>
      </div>
    </section>
  );
}

export function PaymentCancelled() {
  return (
    <PaymentResult
      tone="amber"
      icon={XCircle}
      title="Checkout cancelled"
      description="You left the payment page before confirming. Nothing was charged — resume checkout whenever you are ready."
      primary={{ label: "Resume checkout", href: "/dashboard/patient/appointments" }}
    />
  );
}

export function PaymentFailed() {
  return (
    <PaymentResult
      tone="rose"
      icon={Wallet}
      title="Payment could not be completed"
      description="Your bank declined the transaction. The appointment is still reserved for a short while — try again or use a different card."
      primary={{ label: "Try payment again", href: "/dashboard/patient/appointments" }}
    />
  );
}
