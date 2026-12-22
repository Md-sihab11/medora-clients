"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  Receipt,
  Search,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with live React Query hooks.
 */
type PaymentStatus = "NOT_INTEGRATED" | "PENDING" | "PAID" | "FAILED";

const SAMPLE_TRANSACTIONS: {
  ref: string;
  appointmentId: string;
  patient: string;
  doctor: string;
  amount: number;
  status: PaymentStatus;
  createdAt: string;
}[] = [
  { ref: "TXN-8841", appointmentId: "APT-1042", patient: "Nusrat Islam", doctor: "Dr. Farhana Rahman", amount: 800, status: "PAID", createdAt: "2026-12-20" },
  { ref: "TXN-8840", appointmentId: "APT-1041", patient: "Sabbir Rahman", doctor: "Dr. Kamrul Hasan", amount: 1000, status: "PENDING", createdAt: "2026-12-20" },
  { ref: "TXN-8838", appointmentId: "APT-1039", patient: "Mehjabin Chowdhury", doctor: "Dr. Sneha Das", amount: 600, status: "PAID", createdAt: "2026-12-19" },
  { ref: "TXN-8836", appointmentId: "APT-1036", patient: "Tanvir Ahmed", doctor: "Dr. Farhana Rahman", amount: 800, status: "FAILED", createdAt: "2026-12-18" },
  { ref: "TXN-8834", appointmentId: "APT-1034", patient: "Rifat Sultana", doctor: "Dr. Imran Hossain", amount: 1100, status: "PAID", createdAt: "2026-12-18" },
  { ref: "TXN-8831", appointmentId: "APT-1031", patient: "Arif Mahmud", doctor: "Dr. Nusrat Jahan", amount: 750, status: "NOT_INTEGRATED", createdAt: "2026-12-17" },
  { ref: "TXN-8829", appointmentId: "APT-1029", patient: "Tasnim Ferdous", doctor: "Dr. Kamrul Hasan", amount: 1000, status: "PENDING", createdAt: "2026-12-16" },
  { ref: "TXN-8826", appointmentId: "APT-1026", patient: "Shahriar Kabir", doctor: "Dr. Sneha Das", amount: 600, status: "FAILED", createdAt: "2026-12-15" },
  { ref: "TXN-8823", appointmentId: "APT-1023", patient: "Nusrat Islam", doctor: "Dr. Imran Hossain", amount: 1100, status: "PAID", createdAt: "2026-12-14" },
  { ref: "TXN-8821", appointmentId: "APT-1021", patient: "Farhana Haque", doctor: "Dr. Farhana Rahman", amount: 800, status: "NOT_INTEGRATED", createdAt: "2026-12-13" },
];

const STATUS_OPTIONS = {
  ALL: "All statuses",
  NOT_INTEGRATED: "Not integrated",
  PENDING: "Payment pending",
  PAID: "Paid",
  FAILED: "Payment failed",
} as const;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState<keyof typeof STATUS_OPTIONS>("ALL");
  const [query, setQuery] = useState("");
  const [receipt, setReceipt] = useState<(typeof SAMPLE_TRANSACTIONS)[number] | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SAMPLE_TRANSACTIONS.filter((txn) => {
      const matchesStatus = status === "ALL" || txn.status === status;
      const matchesQuery =
        q.length === 0 ||
        txn.appointmentId.toLowerCase().includes(q) ||
        txn.ref.toLowerCase().includes(q) ||
        txn.patient.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [status, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="Every Stripe charge on the platform — captured, pending, failed and not yet integrated."
      />

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total captured"
          value="৳ 24,15,600"
          hint="1,934 successful charges"
          icon={ArrowUpRight}
          trend={{ value: "9.4% this month", direction: "up" }}
        />
        <StatCard
          label="Pending"
          value="৳ 1,84,200"
          hint="62 payments awaiting confirmation"
          icon={Wallet}
          trend={{ value: "3.1% of volume", direction: "down" }}
        />
        <StatCard
          label="Failed"
          value="৳ 42,900"
          hint="19 declined or expired cards"
          icon={ArrowDownLeft}
          trend={{ value: "1.4% failure rate", direction: "down" }}
        />
        <StatCard
          label="Refunded"
          value="৳ 26,500"
          hint="11 cancelled-visit refunds"
          icon={Receipt}
          trend={{ value: "0.9% of volume", direction: "down" }}
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Select
          items={STATUS_OPTIONS}
          value={status}
          onValueChange={(value) => setStatus(value as keyof typeof STATUS_OPTIONS)}
        >
          <SelectTrigger className="w-full sm:w-48" aria-label="Filter by payment status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="NOT_INTEGRATED">Not integrated</SelectItem>
            <SelectItem value="PENDING">Payment pending</SelectItem>
            <SelectItem value="PAID">Paid</SelectItem>
            <SelectItem value="FAILED">Payment failed</SelectItem>
          </SelectContent>
        </Select>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search APT-1042 or TXN-8841"
            className="pl-8"
            aria-label="Search transactions"
          />
        </div>
      </div>

      {/* Table */}
      <section className="rounded-2xl border border-border bg-card shadow-sm">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Receipt className="size-7" />
            </span>
            <h3 className="mt-4 text-base font-bold text-foreground">
              No transactions found
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              No payment matches the current filters. Try another status or
              search by a different appointment id.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-5"
              onClick={() => {
                setStatus("ALL");
                setQuery("");
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Transaction
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Appointment
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Patient
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Doctor
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Amount
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Method
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Created
                </TableHead>
                <TableHead className="px-4 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((txn) => (
                <TableRow key={txn.ref}>
                  <TableCell className="px-4 font-mono text-xs font-bold text-primary">
                    {txn.ref}
                  </TableCell>
                  <TableCell className="font-mono text-xs font-semibold text-foreground">
                    {txn.appointmentId}
                  </TableCell>
                  <TableCell className="text-sm font-semibold text-foreground">
                    {txn.patient}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {txn.doctor}
                  </TableCell>
                  <TableCell className="text-sm font-bold text-foreground">
                    ৳ {txn.amount.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    Stripe
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={txn.status} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(txn.createdAt)}
                  </TableCell>
                  <TableCell className="px-4 text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setReceipt(txn)}
                    >
                      <Receipt />
                      View receipt
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      {/* Receipt dialog */}
      <Dialog
        open={receipt !== null}
        onOpenChange={(open) => {
          if (!open) setReceipt(null);
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Payment receipt</DialogTitle>
            <DialogDescription>
              {receipt?.ref} · Stripe · {receipt ? formatDate(receipt.createdAt) : ""}
            </DialogDescription>
          </DialogHeader>

          {receipt ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-muted/40 p-4 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Amount
                </p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">
                  ৳ {receipt.amount.toLocaleString()}
                </p>
                <div className="mt-3 flex justify-center">
                  <StatusBadge status={receipt.status} />
                </div>
              </div>

              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Appointment</dt>
                  <dd className="font-mono text-xs font-bold text-foreground">
                    {receipt.appointmentId}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Patient</dt>
                  <dd className="font-semibold text-foreground">{receipt.patient}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Doctor</dt>
                  <dd className="font-semibold text-foreground">{receipt.doctor}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Method</dt>
                  <dd className="font-semibold text-foreground">Stripe · Card</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Created</dt>
                  <dd className="font-semibold text-foreground">
                    {formatDate(receipt.createdAt)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Reference</dt>
                  <dd className="font-mono text-xs font-bold text-foreground">
                    {receipt.ref}
                  </dd>
                </div>
              </dl>
            </div>
          ) : null}

          <DialogFooter className="sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setReceipt(null)}>
              Close
            </Button>
            <Button
              type="button"
              onClick={() => {
                toast.success("Receipt downloaded", {
                  description: `${receipt?.ref} exported as PDF.`,
                });
                setReceipt(null);
              }}
            >
              <Download />
              Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
