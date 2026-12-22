"use client";

import { useMemo, useState } from "react";
import {
  CalendarX2,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with live React Query hooks.
 */
const PAGE_SIZE = 6;

const SAMPLE_APPOINTMENTS: {
  id: string;
  patient: string;
  doctor: string;
  department: string;
  date: string;
  time: string;
  fee: number;
  status: "BOOKED" | "COMPLETED" | "CANCELLED";
}[] = [
  { id: "APT-1042", patient: "Nusrat Islam", doctor: "Dr. Farhana Rahman", department: "Cardiology", date: "2026-12-26", time: "10:30 AM", fee: 800, status: "BOOKED" },
  { id: "APT-1041", patient: "Sabbir Rahman", doctor: "Dr. Kamrul Hasan", department: "Neurology", date: "2026-12-25", time: "04:15 PM", fee: 1000, status: "BOOKED" },
  { id: "APT-1039", patient: "Mehjabin Chowdhury", doctor: "Dr. Sneha Das", department: "Pediatrics", date: "2026-12-24", time: "11:00 AM", fee: 600, status: "COMPLETED" },
  { id: "APT-1036", patient: "Tanvir Ahmed", doctor: "Dr. Farhana Rahman", department: "Cardiology", date: "2026-12-23", time: "09:45 AM", fee: 800, status: "CANCELLED" },
  { id: "APT-1034", patient: "Rifat Sultana", doctor: "Dr. Imran Hossain", department: "Orthopedics", date: "2026-12-22", time: "01:00 PM", fee: 1100, status: "COMPLETED" },
  { id: "APT-1031", patient: "Arif Mahmud", doctor: "Dr. Nusrat Jahan", department: "Dermatology", date: "2026-12-21", time: "05:30 PM", fee: 750, status: "COMPLETED" },
  { id: "APT-1029", patient: "Tasnim Ferdous", doctor: "Dr. Kamrul Hasan", department: "Neurology", date: "2026-12-20", time: "12:15 PM", fee: 1000, status: "BOOKED" },
  { id: "APT-1026", patient: "Shahriar Kabir", doctor: "Dr. Sneha Das", department: "Pediatrics", date: "2026-12-19", time: "10:00 AM", fee: 600, status: "CANCELLED" },
  { id: "APT-1023", patient: "Nusrat Islam", doctor: "Dr. Imran Hossain", department: "Orthopedics", date: "2026-12-18", time: "03:45 PM", fee: 1100, status: "COMPLETED" },
  { id: "APT-1021", patient: "Farhana Haque", doctor: "Dr. Farhana Rahman", department: "Cardiology", date: "2026-12-17", time: "11:30 AM", fee: 800, status: "COMPLETED" },
  { id: "APT-1018", patient: "Zubair Alam", doctor: "Dr. Nusrat Jahan", department: "Dermatology", date: "2026-12-16", time: "06:00 PM", fee: 750, status: "BOOKED" },
  { id: "APT-1015", patient: "Sumaiya Akter", doctor: "Dr. Kamrul Hasan", department: "Neurology", date: "2026-12-15", time: "02:30 PM", fee: 1000, status: "COMPLETED" },
];

const STATUS_OPTIONS = {
  ALL: "All statuses",
  BOOKED: "Booked",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
} as const;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AdminAppointmentsPage() {
  const [status, setStatus] = useState<keyof typeof STATUS_OPTIONS>("ALL");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SAMPLE_APPOINTMENTS.filter((apt) => {
      const matchesStatus = status === "ALL" || apt.status === status;
      const matchesFrom = !from || apt.date >= from;
      const matchesTo = !to || apt.date <= to;
      const matchesQuery =
        q.length === 0 ||
        apt.id.toLowerCase().includes(q) ||
        apt.patient.toLowerCase().includes(q) ||
        apt.doctor.toLowerCase().includes(q);
      return matchesStatus && matchesFrom && matchesTo && matchesQuery;
    });
  }, [status, from, to, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function resetFilters() {
    setStatus("ALL");
    setFrom("");
    setTo("");
    setQuery("");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform appointments"
        description="Every booking across Medora — filter by status, date range or search by id, patient or doctor."
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm lg:flex-row lg:items-end">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Status
          </span>
          <Select
            items={STATUS_OPTIONS}
            value={status}
            onValueChange={(value) => {
              setStatus(value as keyof typeof STATUS_OPTIONS);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full lg:w-44" aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              <SelectItem value="BOOKED">Booked</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="apt-from"
            className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
          >
            From
          </label>
          <Input
            id="apt-from"
            type="date"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value);
              setPage(1);
            }}
            className="lg:w-40"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="apt-to"
            className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
          >
            To
          </label>
          <Input
            id="apt-to"
            type="date"
            value={to}
            onChange={(event) => {
              setTo(event.target.value);
              setPage(1);
            }}
            className="lg:w-40"
          />
        </div>

        <div className="flex flex-1 flex-col gap-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Search
          </span>
          <div className="relative w-full">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="APT-1042, patient or doctor"
              className="pl-8"
              aria-label="Search appointments"
            />
          </div>
        </div>

        <Button type="button" variant="outline" onClick={resetFilters}>
          Reset
        </Button>
      </div>

      {/* Table */}
      <section className="rounded-2xl border border-border bg-card shadow-sm">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CalendarX2 className="size-7" />
            </span>
            <h3 className="mt-4 text-base font-bold text-foreground">
              No appointments found
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Nothing matches the current filters. Widen the date range or
              clear the search to see all bookings.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-5"
              onClick={resetFilters}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Appointment
                  </TableHead>
                  <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Patient
                  </TableHead>
                  <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Doctor
                  </TableHead>
                  <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Department
                  </TableHead>
                  <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Date & time
                  </TableHead>
                  <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Fee
                  </TableHead>
                  <TableHead className="px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((apt) => (
                  <TableRow key={apt.id}>
                    <TableCell className="px-4 font-mono text-xs font-bold text-primary">
                      {apt.id}
                    </TableCell>
                    <TableCell className="text-sm font-semibold text-foreground">
                      {apt.patient}
                    </TableCell>
                    <TableCell className="text-sm font-semibold text-foreground">
                      {apt.doctor}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {apt.department}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(apt.date)} · {apt.time}
                    </TableCell>
                    <TableCell className="text-sm font-bold text-foreground">
                      ৳ {apt.fee.toLocaleString()}
                    </TableCell>
                    <TableCell className="px-4">
                      <StatusBadge status={apt.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-semibold text-muted-foreground">
                Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length} appointments
              </p>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                >
                  <ChevronLeft />
                  Prev
                </Button>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                  (number) => (
                    <Button
                      key={number}
                      type="button"
                      variant={number === currentPage ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setPage(number)}
                    >
                      {number}
                    </Button>
                  )
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setPage((prev) => Math.min(totalPages, prev + 1))
                  }
                >
                  Next
                  <ChevronRight />
                </Button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
