"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CreditCard, Download, FileText, Wallet, Clock3 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type PaymentStatus = "NOT_INTEGRATED" | "PENDING" | "PAID" | "FAILED";

type Transaction = {
  id: string;
  appointmentId: string;
  doctorName: string;
  department: string;
  date: string;
  amount: number;
  method: "Stripe";
  status: PaymentStatus;
};

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with live React Query hooks.
 */
const SAMPLE_TRANSACTIONS: Transaction[] = [
  {
    id: "TXN-58214",
    appointmentId: "APT-1049",
    doctorName: "Dr. Kamrul Hasan",
    department: "Neurology",
    date: "2026-12-14",
    amount: 1000,
    method: "Stripe",
    status: "PAID",
  },
  {
    id: "TXN-58207",
    appointmentId: "APT-1051",
    doctorName: "Dr. Farhana Rahman",
    department: "Cardiology",
    date: "2026-12-16",
    amount: 800,
    method: "Stripe",
    status: "PENDING",
  },
  {
    id: "TXN-58196",
    appointmentId: "APT-1046",
    doctorName: "Dr. Imrul Kayes",
    department: "Dermatology",
    date: "2026-12-11",
    amount: 700,
    method: "Stripe",
    status: "PAID",
  },
  {
    id: "TXN-58182",
    appointmentId: "APT-1039",
    doctorName: "Dr. Nabila Chowdhury",
    department: "Gynecology",
    date: "2026-12-08",
    amount: 900,
    method: "Stripe",
    status: "PAID",
  },
  {
    id: "TXN-58170",
    appointmentId: "APT-1033",
    doctorName: "Dr. Sneha Das",
    department: "Pediatrics",
    date: "2026-12-04",
    amount: 600,
    method: "Stripe",
    status: "PAID",
  },
  {
    id: "TXN-58155",
    appointmentId: "APT-1028",
    doctorName: "Dr. Rafiqul Islam",
    department: "Orthopedics",
    date: "2026-11-30",
    amount: 750,
    method: "Stripe",
    status: "PAID",
  },
  {
    id: "TXN-58141",
    appointmentId: "APT-1024",
    doctorName: "Dr. Farhana Rahman",
    department: "Cardiology",
    date: "2026-11-26",
    amount: 800,
    method: "Stripe",
    status: "FAILED",
  },
  {
    id: "TXN-58133",
    appointmentId: "APT-1019",
    doctorName: "Dr. Kamrul Hasan",
    department: "Neurology",
    date: "2026-11-20",
    amount: 1000,
    method: "Stripe",
    status: "NOT_INTEGRATED",
  },
  {
    id: "TXN-58120",
    appointmentId: "APT-1014",
    doctorName: "Dr. Sneha Das",
    department: "Pediatrics",
    date: "2026-11-15",
    amount: 600,
    method: "Stripe",
    status: "PAID",
  },
];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function PatientPaymentsPage() {
  const [transactions] = useState(SAMPLE_TRANSACTIONS);

  const paid = transactions.filter((transaction) => transaction.status === "PAID");
  const pending = transactions.filter(
    (transaction) => transaction.status === "PENDING"
  );
  const totalSpent = paid.reduce((sum, transaction) => sum + transaction.amount, 0);

  const handleDownload = (transaction: Transaction) => {
    if (transaction.status === "PAID") {
      toast.success("Receipt downloaded", {
        description: `Receipt for ${transaction.appointmentId} (${transaction.id}) saved as PDF.`,
      });
      return;
    }
    toast.error("Receipt unavailable", {
      description: `This payment is ${transaction.status.toLowerCase().replace("_", " ")} — a receipt is issued once the payment settles.`,
    });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Payments & receipts"
        description="Every consultation charge on your account — Stripe settlements, dues and downloadable receipts."
      />

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total spent"
          value={`৳ ${totalSpent.toLocaleString()}`}
          hint={`Across ${paid.length} settled consultations`}
          icon={Wallet}
        />
        <StatCard
          label="Paid"
          value={paid.length}
          hint="Receipts ready to download"
          icon={CreditCard}
        />
        <StatCard
          label="Pending"
          value={pending.length}
          hint="Dues awaiting settlement"
          icon={Clock3}
        />
      </div>

      {/* Transactions */}
      {transactions.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          description="When your first consultation is charged, the transaction and its Stripe receipt appear here."
          action={{ label: "Find a specialist", href: "/doctors" }}
        />
      ) : (
        <div className="rounded-2xl border border-border bg-card shadow-sm">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-extrabold text-foreground">
              Transaction history
            </h2>
            <p className="text-xs text-muted-foreground">
              {transactions.length} transactions · all amounts in Bangladeshi Taka
            </p>
          </div>

          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Appointment
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Doctor
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Date
                </TableHead>
                <TableHead className="text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Amount
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Method
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="pr-5 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Receipt
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="pl-5">
                    <span className="block text-sm font-bold text-foreground">
                      {transaction.appointmentId}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {transaction.id}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="block text-sm font-semibold text-foreground">
                      {transaction.doctorName}
                    </span>
                    <span className="text-xs text-primary">
                      {transaction.department}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(transaction.date)}
                  </TableCell>
                  <TableCell className="text-right text-sm font-extrabold text-foreground">
                    ৳ {transaction.amount.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {transaction.method}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={transaction.status} />
                  </TableCell>
                  <TableCell className="pr-5 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownload(transaction)}
                    >
                      <Download />
                      Download
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <p className="flex items-center gap-2 text-xs leading-5 text-muted-foreground">
        <FileText className="size-3.5 shrink-0" />
        Payments are processed by Stripe. Failed charges are automatically
        retried once before the appointment is released.
      </p>
    </div>
  );
}
