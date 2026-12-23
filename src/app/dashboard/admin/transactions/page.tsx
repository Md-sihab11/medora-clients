"use client";

import { useMemo, useState } from "react";
import { Search, Wallet } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAdminAppointments, useAdminPayments, useAdminUsers } from "@/lib/hooks/admin";
import { useDoctors } from "@/lib/hooks/doctors";

const STATUS_OPTIONS = { ALL: "All statuses", PENDING: "Pending", SUCCEEDED: "Succeeded", FAILED: "Failed" } as const;
function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}
function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: currency.toUpperCase(), maximumFractionDigits: 2 }).format(amount);
}

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState<keyof typeof STATUS_OPTIONS>("ALL");
  const [query, setQuery] = useState("");
  const paymentsQuery = useAdminPayments({ page: 1, limit: 100, status });
  const appointmentsQuery = useAdminAppointments({ page: 1, limit: 100, status: "ALL" });
  const usersQuery = useAdminUsers({ page: 1, limit: 100 });
  const doctorsQuery = useDoctors({ limit: 50 });

  const payments = paymentsQuery.data?.items ?? [];
  const appointments = new Map((appointmentsQuery.data?.items ?? []).map((item) => [item.id, item]));
  const users = new Map((usersQuery.data?.items ?? []).map((item) => [item.id, item.name]));
  const doctors = new Map((doctorsQuery.data?.items ?? []).map((item) => [item.id, item]));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payments.filter((payment) => {
      const appointment = appointments.get(payment.appointmentId);
      const patient = users.get(payment.patientId) ?? payment.patientId;
      const doctor = appointment ? doctors.get(appointment.doctorId)?.name ?? appointment.doctorId : "";
      return !q || payment.id.toLowerCase().includes(q) || (payment.transactionId ?? "").toLowerCase().includes(q) || payment.appointmentId.toLowerCase().includes(q) || patient.toLowerCase().includes(q) || doctor.toLowerCase().includes(q);
    });
  }, [payments, appointments, users, doctors, query]);

  const succeeded = payments.filter((payment) => payment.status === "SUCCEEDED");
  const succeededAmount = succeeded.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Transactions" description="Confirmed Stripe payments and their transaction references. Appointment approval remains a separate admin decision." />
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Confirmed payments loaded" value={succeeded.length.toString()} icon={Wallet} />
        <StatCard label="Confirmed amount loaded" value={formatMoney(succeededAmount, succeeded[0]?.currency ?? "bdt")} icon={Wallet} />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Select items={STATUS_OPTIONS} value={status} onValueChange={(value) => setStatus(value as keyof typeof STATUS_OPTIONS)}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem><SelectItem value="PENDING">Payment pending</SelectItem><SelectItem value="SUCCEEDED">Payment confirmed</SelectItem><SelectItem value="FAILED">Failed</SelectItem>
          </SelectContent>
        </Select>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search payment, appointment, patient or doctor" className="pl-8" />
        </div>
        <Button type="button" variant="outline" onClick={() => { setStatus("ALL"); setQuery(""); }}>Reset</Button>
      </div>
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {paymentsQuery.isLoading ? <p className="p-8 text-center text-sm text-muted-foreground">Loading payment records…</p>
        : paymentsQuery.isError ? <p className="p-8 text-center text-sm text-destructive">{paymentsQuery.error.message}</p>
        : filtered.length === 0 ? <p className="p-12 text-center text-sm text-muted-foreground">The backend returned no payment records for these filters.</p>
        : (
          <Table>
            <TableHeader><TableRow><TableHead>Payment record</TableHead><TableHead>Stripe transaction reference</TableHead><TableHead>Appointment</TableHead><TableHead>Patient</TableHead><TableHead>Doctor</TableHead><TableHead>Amount</TableHead><TableHead>Payment status</TableHead><TableHead>Appointment decision</TableHead><TableHead>Created</TableHead></TableRow></TableHeader>
            <TableBody>
              {filtered.map((payment) => {
                const appointment = appointments.get(payment.appointmentId);
                return <TableRow key={payment.id}>
                  <TableCell className="font-mono text-xs text-primary" title={payment.id}>{compactId(payment.id)}</TableCell>
                  <TableCell className="max-w-44 break-all font-mono text-[10px]" title={payment.transactionId ?? "Transaction reference unavailable"}>{payment.transactionId ? compactId(payment.transactionId) : "Not available"}</TableCell>
                  <TableCell className="font-mono text-xs" title={payment.appointmentId}>{compactId(payment.appointmentId)}</TableCell>
                  <TableCell className="text-sm">{users.get(payment.patientId) ?? compactId(payment.patientId)}</TableCell>
                  <TableCell className="text-sm">{appointment ? doctors.get(appointment.doctorId)?.name ?? compactId(appointment.doctorId) : "Not available"}</TableCell>
                  <TableCell className="text-sm font-bold">{formatMoney(payment.amount, payment.currency)}</TableCell>
                  <TableCell><StatusBadge status={payment.status} label={payment.status === "SUCCEEDED" ? "Payment confirmed" : undefined} /></TableCell>
                  <TableCell>
                    {payment.status === "SUCCEEDED" && appointment?.status === "BOOKED" ? (
                      <StatusBadge status="PENDING_REVIEW" label="Pending admin decision" />
                    ) : appointment ? (
                      <StatusBadge status={appointment.status} />
                    ) : (
                      <span className="text-xs text-muted-foreground">Not available</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{formatDate(payment.createdAt)}</TableCell>
                </TableRow>;
              })}
            </TableBody>
          </Table>
        )}
        {paymentsQuery.data?.meta ? <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">Showing {payments.length} of {paymentsQuery.data.meta.total} payment records (maximum 100 loaded here). The summary above covers loaded rows only.</p> : null}
      </section>
    </div>
  );
}
