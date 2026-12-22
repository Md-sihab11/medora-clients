"use client";

import { CreditCard, Wallet } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useMyAppointments } from "@/lib/hooks/appointments";
import { useCheckout } from "@/lib/hooks/payments";
import { useDoctors } from "@/lib/hooks/doctors";
import { useDepartments } from "@/lib/hooks/admin";

function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}
function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function PatientPaymentsPage() {
  const appointmentsQuery = useMyAppointments();
  const checkout = useCheckout();
  const doctorsQuery = useDoctors({ limit: 50 });
  const departmentsQuery = useDepartments();
  const appointments = appointmentsQuery.data ?? [];
  const doctors = new Map((doctorsQuery.data?.items ?? []).map((doctor) => [doctor.id, doctor]));
  const departments = new Map((departmentsQuery.data ?? []).map((department) => [department.id, department.name]));
  const paid = appointments.filter((appointment) => appointment.paymentStatus === "PAID");
  const outstanding = appointments.filter((appointment) => appointment.status === "BOOKED" && appointment.paymentStatus !== "PAID");

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="Payment state is read from your real appointments. The backend does not currently expose a separate patient transaction-history endpoint." />
      {appointmentsQuery.isLoading ? <p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading appointment payment statuses…</p>
      : appointmentsQuery.isError ? <p className="rounded-xl border border-destructive/30 p-8 text-center text-sm text-destructive">{appointmentsQuery.error.message}</p>
      : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard title="Paid appointments" value={paid.length.toString()} icon={Wallet} />
            <StatCard title="Outstanding appointments" value={outstanding.length.toString()} icon={CreditCard} />
          </div>
          <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {appointments.length === 0 ? <p className="p-12 text-center text-sm text-muted-foreground">No appointments or payment statuses were returned by the backend.</p> : (
              <Table>
                <TableHeader><TableRow><TableHead>Appointment</TableHead><TableHead>Doctor</TableHead><TableHead>Department</TableHead><TableHead>Appointment time</TableHead><TableHead>Fee</TableHead><TableHead>Payment status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {appointments.map((appointment) => {
                    const doctor = doctors.get(appointment.doctorId);
                    const canPay = appointment.status === "BOOKED" && appointment.paymentStatus !== "PAID";
                    return <TableRow key={appointment.id}>
                      <TableCell className="font-mono text-xs text-primary" title={appointment.id}>{compactId(appointment.id)}</TableCell>
                      <TableCell className="text-sm font-semibold">{doctor?.name ?? compactId(appointment.doctorId)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{doctor ? departments.get(doctor.departmentId) ?? "Not available" : "Not available"}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(appointment.startAt)}</TableCell>
                      <TableCell className="text-sm font-bold">৳ {appointment.consultationFee.toLocaleString()}</TableCell>
                      <TableCell><StatusBadge status={appointment.paymentStatus} /></TableCell>
                      <TableCell className="text-right">
                        {canPay ? <Button size="sm" onClick={() => checkout.mutate(appointment.id, { onError: (error) => { import("sonner").then(({ toast }) => toast.error(error.message)); } })} disabled={checkout.isPending}>Pay now</Button> : <span className="text-xs text-muted-foreground">No action</span>}
                      </TableCell>
                    </TableRow>;
                  })}
                </TableBody>
              </Table>
            )}
          </section>
          <p className="text-xs text-muted-foreground">The amount shown is the consultation fee returned by the appointment API. Stripe transaction IDs and a standalone patient payment ledger are not currently provided by the backend.</p>
        </>
      )}
    </div>
  );
}
