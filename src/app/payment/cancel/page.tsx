import type { Metadata } from "next";
import { PaymentCancelled } from "@/components/payment/payment-result";

export const metadata: Metadata = {
  title: "Payment Cancelled",
  robots: { index: false },
};

export default function PaymentCancelPage() {
  return <PaymentCancelled />;
}
