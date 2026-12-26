"use client";

import { useQueries, type Query } from "@tanstack/react-query";
import { CreditCard, Download, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { api } from "@/lib/api";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useMyAppointments } from "@/lib/hooks/appointments";
import { useCheckout } from "@/lib/hooks/payments";
import { useDoctors } from "@/lib/hooks/doctors";
import { useDepartments } from "@/lib/hooks/admin";
import type { AppointmentPaymentStatus, PaymentReceipt } from "@/lib/types";
import { downloadPaymentReceipt } from "@/lib/receipt-pdf";

function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}
function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
function formatMoney(amount: number, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: currency.toUpperCase(), maximumFractionDigits: 2 }).format(amount);
}

export default function PatientPaymentsPage() {
  const [receiptLoading, setReceiptLoading] = useState<string | null>(null);
  const appointmentsQuery = useMyAppointments();
  const checkout = useCheckout();
  const doctorsQuery = useDoctors({ limit: 50 });
  const departmentsQuery = useDepartments();
  const appointments = appointmentsQuery.data ?? [];

  const paymentQueries = useQueries({
    queries: appointments.map((appointment) => ({
      queryKey: ["payments", "appointment", appointment.id],
      queryFn: () => api.get<AppointmentPaymentStatus>(`/api/payments/appointment/${appointment.id}`),
      retry: false,
      refetchInterval: (query: Query<AppointmentPaymentStatus, Error>) => {
        const status = query.state.data?.paymentStatus;
        return status === "PAID" || status === "FAILED" ? false : 2500;
      },
    })),
  });

  const doctors = new Map((doctorsQuery.data?.items ?? []).map((doctor) => [doctor.id, doctor]));
  const departments = new Map((departmentsQuery.data ?? []).map((department) => [department.id, department.name]));
  const paidCount = appointments.filter((appointment, index) =>
    paymentQueries[index]?.data?.paymentStatus === "PAID" || appointment.paymentStatus === "PAID"
  ).length;
  const outstandingCount = appointments.filter((appointment, index) => {
    const status = paymentQueries[index]?.data?.paymentStatus ?? appointment.paymentStatus;
    return appointment.status === "BOOKED" && status !== "PAID";
  }).length;

  const paymentLoading = paymentQueries.some((query) => query.isLoading);

  async function handleDownloadReceipt(appointmentId: string) {
    setReceiptLoading(appointmentId);
    try {
      const receipt = await api.get<PaymentReceipt>("/api/payments/appointment/" + appointmentId + "/receipt");
      downloadPaymentReceipt(receipt);
      toast.success("Payment receipt downloaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not download the receipt.");
    } finally {
      setReceiptLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="Track Stripe-confirmed payments, resume an open checkout and download payment receipts." />
      {appointmentsQuery.isLoading ? <p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading your appointments…</p>
      : appointmentsQuery.isError ? <p className="rounded-xl border border-destructive/30 p-8 text-center text-sm text-destructive">{appointmentsQuery.error.message}</p>
      : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="Paid appointments" value={paidCount.toString()} icon={Wallet} />
            <StatCard label="Outstanding appointments" value={outstandingCount.toString()} icon={CreditCard} />
          </div>
          <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {appointments.length === 0 ? <p className="p-12 text-center text-sm text-muted-foreground">No appointment or payment records were returned by the backend.</p> : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Appointment</TableHead><TableHead>Doctor</TableHead><TableHead>Department</TableHead><TableHead>Appointment time</TableHead><TableHead>Amount</TableHead><TableHead>Payment status</TableHead><TableHead>Appointment status</TableHead><TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointments.map((appointment, index) => {
                    const doctor = doctors.get(appointment.doctorId);
                    const paymentQuery = paymentQueries[index];
                    const detail = paymentQuery?.data;
                    const status = detail?.paymentStatus === "NOT_STARTED"
                      ? "NOT_INTEGRATED"
                      : detail?.paymentStatus ?? appointment.paymentStatus;
                    const canPay = appointment.status === "BOOKED" && status !== "PAID" && status !== "PENDING";
                    const amount = detail?.payment?.amount ?? appointment.consultationFee;
                    const currency = detail?.payment?.currency ?? "BDT";
                    const transactionReference = detail?.payment?.transactionId ?? detail?.payment?.paymentId;

                    return (
                      <TableRow key={appointment.id}>
                        <TableCell className="font-mono text-xs text-primary" title={appointment.id}>{compactId(appointment.id)}</TableCell>
                        <TableCell className="text-sm font-semibold">{doctor?.name ?? compactId(appointment.doctorId)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{doctor ? departments.get(doctor.departmentId) ?? "Not available" : "Not available"}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{formatDate(appointment.startAt)}</TableCell>
                        <TableCell className="text-sm font-bold">{formatMoney(amount, currency)}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <StatusBadge status={status} label={status === "PAID" ? "Payment confirmed" : undefined} />
                            {transactionReference ? <p className="break-all font-mono text-[10px] text-muted-foreground" title={transactionReference}>Transaction: {compactId(transactionReference)}</p> : null}
                            {detail?.payment?.paidAt ? <p className="text-[10px] text-muted-foreground">Paid: {formatDate(detail.payment.paidAt)}</p> : null}
                            {paymentQuery?.isError ? <p className="text-[10px] text-destructive">Payment detail unavailable</p> : null}
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={appointment.status} />
                        </TableCell>
                        <TableCell>
                          {status === "PAID" ? (
                            <Button size="sm" variant="outline" onClick={() => void handleDownloadReceipt(appointment.id)} disabled={receiptLoading !== null}>
                              <Download /> {receiptLoading === appointment.id ? "Preparing…" : "Download receipt"}
                            </Button>
                          ) : status === "PENDING" && detail?.payment?.checkoutUrl ? (
                            <Button size="sm" variant="outline" onClick={() => window.location.assign(detail!.payment!.checkoutUrl!)}>
                              Resume checkout
                            </Button>
                          ) : status === "PENDING" && detail?.payment && !detail.payment.transactionId ? (
                            <Button size="sm" onClick={() => checkout.mutate(appointment.id, { onError: (error) => toast.error(error.message) })} disabled={checkout.isPending}>
                              {checkout.isPending ? "Opening…" : "Resume payment"}
                            </Button>
                          ) : canPay ? (
                            <Button size="sm" onClick={() => checkout.mutate(appointment.id, { onError: (error) => toast.error(error.message) })} disabled={checkout.isPending}>Pay now</Button>
                          ) : <span className="text-xs text-muted-foreground">{status === "PENDING" ? "Awaiting Stripe confirmation" : "No action"}</span>}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </section>
          {paymentLoading ? <p className="text-xs text-muted-foreground">Checking payment metadata with Medora…</p> : null}
          <p className="text-xs text-muted-foreground">Paid amounts, payment references and paid timestamps are shown only when returned by the backend. The consultation fee is used as the displayed amount until a payment record exists.</p>
        </>
      )}
    </div>
  );
}
