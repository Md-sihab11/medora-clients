"use client";

import { useMemo, useState } from "react";
import { CalendarX2, Search } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAdminAppointments, useAdminUsers, useDepartments } from "@/lib/hooks/admin";
import { useDoctors } from "@/lib/hooks/doctors";

const STATUS_OPTIONS = { ALL: "All statuses", BOOKED: "Booked", COMPLETED: "Completed", CANCELLED: "Cancelled" } as const;
function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}

export default function AdminAppointmentsPage() {
  const [status, setStatus] = useState<keyof typeof STATUS_OPTIONS>("ALL");
  const [query, setQuery] = useState("");
  const appointmentsQuery = useAdminAppointments({ page: 1, limit: 100, status });
  const usersQuery = useAdminUsers({ page: 1, limit: 100 });
  const doctorsQuery = useDoctors({ limit: 50 });
  const departmentsQuery = useDepartments();

  const appointments = appointmentsQuery.data?.items ?? [];
  const userNames = new Map((usersQuery.data?.items ?? []).map((item) => [item.id, item.name]));
  const doctors = new Map((doctorsQuery.data?.items ?? []).map((item) => [item.id, item]));
  const departmentNames = new Map((departmentsQuery.data ?? []).map((item) => [item.id, item.name]));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return appointments.filter((apt) => {
      const doctor = doctors.get(apt.doctorId);
      const patientName = userNames.get(apt.patientId) ?? apt.patientId;
      const doctorName = doctor?.name ?? apt.doctorId;
      return !q || apt.id.toLowerCase().includes(q) || patientName.toLowerCase().includes(q) || doctorName.toLowerCase().includes(q);
    });
  }, [appointments, query, doctors, userNames]);

  function resetFilters() {
    setStatus("ALL");
    setQuery("");
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Platform appointments" description="Review appointment requests separately from payment confirmation. A paid booking stays pending admin decision until it is reviewed." />
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</label>
          <Select items={STATUS_OPTIONS} value={status} onValueChange={(value) => setStatus(value as keyof typeof STATUS_OPTIONS)}>
            <SelectTrigger className="w-full sm:w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem><SelectItem value="BOOKED">Booked</SelectItem><SelectItem value="COMPLETED">Completed</SelectItem><SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search appointment, patient or doctor" className="pl-8" />
        </div>
        <Button type="button" variant="outline" onClick={resetFilters}>Reset</Button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {appointmentsQuery.isLoading ? <p className="p-8 text-center text-sm text-muted-foreground">Loading appointments from the backend…</p>
        : appointmentsQuery.isError ? <p className="p-8 text-center text-sm text-destructive">{appointmentsQuery.error.message}</p>
        : filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <CalendarX2 className="size-8 text-muted-foreground" />
            <h3 className="mt-3 font-bold text-foreground">No appointments found</h3>
            <p className="mt-1 text-sm text-muted-foreground">The backend returned no appointments matching these filters.</p>
          </div>
        ) : (
          <Table>
            <TableHeader><TableRow>
              <TableHead>Appointment</TableHead><TableHead>Patient</TableHead><TableHead>Doctor</TableHead><TableHead>Department</TableHead><TableHead>Date & time</TableHead><TableHead>Payment</TableHead><TableHead>Appointment decision</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {filtered.map((apt) => {
                const doctor = doctors.get(apt.doctorId);
                return <TableRow key={apt.id}>
                  <TableCell className="font-mono text-xs font-bold text-primary" title={apt.id}>{compactId(apt.id)}</TableCell>
                  <TableCell className="text-sm font-semibold">{userNames.get(apt.patientId) ?? compactId(apt.patientId)}</TableCell>
                  <TableCell className="text-sm font-semibold">{doctor?.name ?? compactId(apt.doctorId)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{doctor ? departmentNames.get(doctor.departmentId) ?? "Not available" : "Not available"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(apt.startAt)}</TableCell>
                  <TableCell><StatusBadge status={apt.paymentStatus} label={apt.paymentStatus === "PAID" ? "Payment confirmed" : undefined} /></TableCell>
                  <TableCell>
                    <StatusBadge
                      status={apt.status}
                      label={
                        apt.status === "BOOKED" && apt.paymentStatus === "PAID"
                          ? "Pending admin decision"
                          : undefined
                      }
                    />
                  </TableCell>
                </TableRow>;
              })}
            </TableBody>
          </Table>
        )}
        {appointmentsQuery.data?.meta ? <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">Showing {appointments.length} of {appointmentsQuery.data.meta.total} backend appointments (maximum 100 loaded here). No consultation fee is shown because the admin list endpoint does not return one.</p> : null}
      </section>
    </div>
  );
}
