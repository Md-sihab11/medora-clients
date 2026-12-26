"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import { useCheckout } from "@/lib/hooks/payments";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/status-badge";

type PaymentStatusResponse = {
  appointmentId: string;
  appointmentStatus: "BOOKED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  paymentStatus: "PAID" | "PENDING" | "FAILED" | "NOT_STARTED";
  payment: {
    paymentId: string;
    transactionId: string | null;
    checkoutUrl?: string | null;
    amount: number;
    currency: string;
    paidAt: string | null;
    createdAt: string;
  } | null;
};

type Props = {
  mode: "success" | "cancelled" | "failed";
};

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function PaymentStatusReturn({ mode }: Props) {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointmentId");
  const checkout = useCheckout();

  // A cancel redirect asks the backend to close the unpaid Stripe session once.
  // The status query below then polls only the Medora API, not Stripe repeatedly.
  const cancelCheckoutQuery = useQuery({
    queryKey: ["payments", "cancel-checkout", appointmentId],
    enabled: mode === "cancelled" && Boolean(appointmentId),
    queryFn: () => {
      if (!appointmentId) throw new Error("Appointment reference is missing.");
      return api.post<{
        appointmentId: string;
        paymentStatus: "PAID" | "PENDING" | "FAILED" | "NOT_STARTED";
      }>(`/api/payments/appointment/${appointmentId}/cancel`);
    },
    retry: false,
  });

  const paymentQuery = useQuery({
    queryKey: ["payments", "return-status", appointmentId, mode],
    enabled:
      Boolean(appointmentId) &&
      (mode !== "cancelled" ||
        cancelCheckoutQuery.isSuccess ||
        cancelCheckoutQuery.isError),
    queryFn: () => {
      if (!appointmentId) throw new Error("Appointment reference is missing.");
      return api.get<PaymentStatusResponse>(
        `/api/payments/appointment/${appointmentId}`
      );
    },
    retry: false,
    refetchInterval: (query) => {
      const status = query.state.data?.paymentStatus;
      return status === "PAID" || status === "FAILED" ? false : 2500;
    },
  });

  const payment = paymentQuery.data;
  const isPaid = payment?.paymentStatus === "PAID";
  const isFailed = payment?.paymentStatus === "FAILED";
  const isPending = payment?.paymentStatus === "PENDING";
  const isNotStarted = payment?.paymentStatus === "NOT_STARTED";
  const checkoutUrl = payment?.payment?.checkoutUrl;
  const canResumeUnstartedCheckout =
    isPending &&
    Boolean(payment?.payment) &&
    !payment?.payment?.transactionId &&
    mode !== "cancelled";

  let title = "Checking payment status";
  let description =
    "Medora is checking the payment record and confirming it with Stripe.";
  let Icon = Clock3;
  let tone =
    "border-amber-300/40 bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300";

  if (!appointmentId) {
    title = "Payment reference unavailable";
    description =
      "This return URL does not contain an appointment reference, so Medora cannot look up a payment record.";
    Icon = AlertCircle;
    tone = "border-border bg-muted text-muted-foreground";
  } else if (mode === "cancelled" && cancelCheckoutQuery.isPending) {
    title = "Closing unpaid checkout";
    description =
      "Medora is asking Stripe to close this checkout safely. If the payment was already completed, it will still be confirmed.";
  } else if (paymentQuery.isLoading) {
    title = "Checking with Medora";
    description =
      "Payment is shown as confirmed only after Stripe's verified payment state is saved by the backend.";
  } else if (paymentQuery.isError) {
    title = "Payment status could not be loaded";
    description = paymentQuery.error.message;
    Icon = AlertCircle;
    tone =
      "border-rose-300/40 bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300";
  } else if (isPaid) {
    title = "Payment confirmed";
    description =
      payment?.appointmentStatus === "BOOKED"
        ? "Your payment is confirmed and your appointment is booked. You can review the appointment details in your dashboard."
        : "Your payment is confirmed. You can review the latest appointment status in your dashboard.";
    Icon = CheckCircle2;
    tone =
      "border-emerald-300/40 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300";
  } else if (isFailed) {
    title = "Payment attempt not completed";
    description =
      "Stripe confirms that this checkout did not complete. You can return to your appointment and retry payment if the booking is still eligible.";
    Icon = XCircle;
    tone =
      "border-rose-300/40 bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300";
  } else if (isPending) {
    title =
      mode === "cancelled"
        ? "Payment is still being processed"
        : "Waiting for payment confirmation";
    description =
      "Medora is checking the saved Stripe Checkout session and waiting for a final provider status. Do not start another payment while this one is pending.";
    if (mode === "cancelled" && cancelCheckoutQuery.isError) {
      description =
        "Medora could not safely close the checkout yet. The payment remains pending until Stripe confirms whether it completed or was closed.";
    }
  } else if (isNotStarted) {
    title = "No payment recorded";
    description =
      "The backend has not recorded a payment attempt for this appointment.";
    Icon = AlertCircle;
    tone = "border-border bg-muted text-muted-foreground";
  }

  const StatusIcon = Icon;

  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-5 py-16 text-center sm:px-8">
      <span className={`flex size-20 items-center justify-center rounded-full border ${tone}`}>
        <StatusIcon className="size-10" strokeWidth={2.2} />
      </span>

      <h1 className="mt-7 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
      <p className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
        {description}
      </p>

      {payment?.payment ? (
        <div className="mt-8 w-full rounded-2xl border border-border bg-card p-5 text-left shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Backend payment record
          </p>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Amount</dt>
              <dd className="mt-1 text-sm font-bold text-foreground">
                {formatMoney(payment.payment.amount, payment.payment.currency)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Payment status</dt>
              <dd className="mt-1 text-sm font-bold text-foreground">
                {isPaid ? "Payment confirmed" : payment.paymentStatus}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">
                Stripe transaction reference
              </dt>
              <dd className="mt-1 break-all font-mono text-xs text-foreground">
                {payment.payment.transactionId ?? payment.payment.paymentId}
              </dd>
            </div>
            {isPaid ? (
              <div>
                <dt className="text-xs text-muted-foreground">Appointment status</dt>
                <dd className="mt-1">
                  <StatusBadge status={payment.appointmentStatus} />
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs text-muted-foreground">Paid at</dt>
              <dd className="mt-1 text-sm text-foreground">
                {payment.payment.paidAt
                  ? formatDate(payment.payment.paidAt)
                  : "Not confirmed yet"}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}

      {isPending ? (
        <p className="mt-5 inline-flex items-center gap-2 text-xs text-muted-foreground">
          <RefreshCw className="size-3.5 animate-spin" />
          Refreshing payment status from Medora…
        </p>
      ) : null}

      {isPending && checkoutUrl ? (
        <Button
          type="button"
          className="mt-5"
          onClick={() => window.location.assign(checkoutUrl)}
        >
          Continue secure checkout <ArrowRight className="size-4" />
        </Button>
      ) : null}

      {canResumeUnstartedCheckout && appointmentId ? (
        <Button
          type="button"
          className="mt-5"
          onClick={() => checkout.mutate(appointmentId)}
          disabled={checkout.isPending}
        >
          {checkout.isPending ? "Preparing checkout…" : "Resume checkout"}
          <ArrowRight className="size-4" />
        </Button>
      ) : null}

      {mode === "cancelled" && isPending && cancelCheckoutQuery.isError ? (
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => void cancelCheckoutQuery.refetch()}
          disabled={cancelCheckoutQuery.isFetching}
        >
          <RefreshCw
            className={`size-4 ${cancelCheckoutQuery.isFetching ? "animate-spin" : ""}`}
          />
          Try closing checkout again
        </Button>
      ) : null}

      {!appointmentId ||
      paymentQuery.isError ||
      isNotStarted ||
      isFailed ||
      isPending ? (
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => void paymentQuery.refetch()}
          disabled={!appointmentId || paymentQuery.isFetching}
        >
          <RefreshCw
            className={`size-4 ${paymentQuery.isFetching ? "animate-spin" : ""}`}
          />
          Check payment status
        </Button>
      ) : null}

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard/patient/appointments"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
        >
          View my appointments <ArrowRight className="size-4" />
        </Link>
        <Link
          href="/dashboard/patient/payments"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-bold text-foreground transition hover:border-primary/40"
        >
          <CreditCard className="size-4" /> Payment status
        </Link>
      </div>
      <p className="mt-6 max-w-lg text-xs leading-5 text-muted-foreground">
        The status shown here comes from Medora's payment API. The backend
        processes signed Stripe webhooks and checks the saved Checkout session
        with Stripe if a webhook is delayed.
      </p>
    </section>
  );
}
