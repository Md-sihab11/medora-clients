import type { Metadata } from "next";
import { PaymentFailed } from "@/components/payment/payment-result";

export const metadata: Metadata = {
  title: "Payment Failed",
  robots: { index: false },
};

export default function PaymentFailPage() {
  return <PaymentFailed />;
}
