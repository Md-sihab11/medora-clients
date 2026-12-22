import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentStatusReturn } from "@/components/payment/payment-status-return";

export const metadata: Metadata = {
  title: "Payment Status",
  robots: { index: false },
};

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-2xl px-5 py-20 text-center text-sm text-muted-foreground">Loading payment status…</div>}>
      <PaymentStatusReturn mode="cancelled" />
    </Suspense>
  );
}
