"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  BadgeCheck,
  Eye,
  GraduationCap,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
type VerificationStatus = "PENDING_REVIEW" | "APPROVED" | "REJECTED";

const SAMPLE_APPLICATIONS: (Record<string, unknown> & {
  id: string;
  name: string;
  email: string;
  department: string;
  degree: string;
  license: string;
  fee: number;
  submittedAt: string;
  status: VerificationStatus;
  experience: number;
  phone: string;
  address: string;
  bio: string;
})[] = [
  {
    id: "DOC-2087",
    name: "Dr. Ashraful Alam",
    email: "ashraful.alam@medora.com.bd",
    department: "Internal Medicine",
    degree: "MBBS, FCPS (Medicine)",
    license: "BMDC-A-45219",
    fee: 900,
    submittedAt: "2026-12-18",
    status: "PENDING_REVIEW",
    experience: 12,
    phone: "+880 1712-445566",
    address: "House 412, Road 11, Banani, Dhaka 1213",
    bio: "Former consultant at Bangabandhu Sheikh Mujib Medical University. Special interest in diabetes and hypertension management.",
  },
  {
    id: "DOC-2085",
    name: "Dr. Nusrat Jahan",
    email: "nusrat.jahan@medora.com.bd",
    department: "Dermatology",
    degree: "MBBS, DDV (Dermatology)",
    license: "BMDC-D-31877",
    fee: 750,
    submittedAt: "2026-12-17",
    status: "PENDING_REVIEW",
    experience: 8,
    phone: "+880 1819-772200",
    address: "Flat B3, 5th Floor, Gulshan Avenue, Dhaka 1212",
    bio: "Trained at Dhaka Medical College Hospital. Treats acne, eczema and hair-loss disorders with a focus on adolescent-safe protocols.",
  },
  {
    id: "DOC-2083",
    name: "Dr. Imran Hossain",
    email: "imran.hossain@medora.com.bd",
    department: "Orthopedics",
    degree: "MBBS, MS (Orthopedic Surgery)",
    license: "BMDC-O-27405",
    fee: 1100,
    submittedAt: "2026-12-16",
    status: "PENDING_REVIEW",
    experience: 15,
    phone: "+880 1533-810099",
    address: "House 27, Road 3, Dhanmondi, Dhaka 1205",
    bio: "Arthroscopy and sports-injury specialist. Previously served at National Institute of Trauma & Orthopaedic Rehabilitation.",
  },
  {
    id: "DOC-2079",
    name: "Dr. Farhana Rahman",
    email: "farhana.rahman@medora.com.bd",
    department: "Cardiology",
    degree: "MBBS, MD (Cardiology)",
    license: "BMDC-C-19843",
    fee: 800,
    submittedAt: "2026-12-11",
    status: "APPROVED",
    experience: 14,
    phone: "+880 1611-300455",
    address: "House 8, Road 6, Dhanmondi, Dhaka 1205",
    bio: "Interventional cardiologist with 500+ cath procedures. Fellow of the Bangladesh College of Physicians and Surgeons.",
  },
  {
    id: "DOC-2074",
    name: "Dr. Kamrul Hasan",
    email: "kamrul.hasan@medora.com.bd",
    department: "Neurology",
    degree: "MBBS, MD (Neurology)",
    license: "BMDC-N-22190",
    fee: 1000,
    submittedAt: "2026-12-09",
    status: "APPROVED",
    experience: 17,
    phone: "+880 1755-606123",
    address: "House 15, Road 4, Gulshan, Dhaka 1212",
    bio: "Stroke and epilepsy specialist. Completed fellowship in cerebrovascular medicine at Singapore General Hospital.",
  },
  {
    id: "DOC-2068",
    name: "Dr. Sadia Karim",
    email: "sadia.karim@medora.com.bd",
    department: "Pediatrics",
    degree: "MBBS, DCH, FCPS (Pediatrics)",
    license: "BMDC-P-16602",
    fee: 650,
    submittedAt: "2026-12-05",
    status: "REJECTED",
    experience: 6,
    phone: "+880 1922-114477",
    address: "House 330, Block C, Bashundhara R/A, Dhaka 1229",
    bio: "Neonatal care and childhood nutrition. Application rejected — BMDC renewal certificate was expired at time of review.",
  },
];

type TabValue = "PENDING_REVIEW" | "APPROVED" | "REJECTED" | "ALL";

const TABS: { value: TabValue; label: string }[] = [
  { value: "PENDING_REVIEW", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ALL", label: "All" },
];

function initials(name: string) {
  return name
    .replace(/^Dr\.\s*/, "")
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type Application = (typeof SAMPLE_APPLICATIONS)[number];

export default function AdminDoctorsPage() {
  const [tab, setTab] = useState<TabValue>("PENDING_REVIEW");
  const [query, setQuery] = useState("");
  const [applications, setApplications] = useState(SAMPLE_APPLICATIONS);

  const [viewing, setViewing] = useState<Application | null>(null);
  const [confirming, setConfirming] = useState<Application | null>(null);
  const [rejecting, setRejecting] = useState<Application | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesTab = tab === "ALL" || app.status === tab;
      const matchesQuery =
        q.length === 0 ||
        app.name.toLowerCase().includes(q) ||
        app.license.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [applications, tab, query]);

  function handleApprove() {
    if (!confirming) return;
    setApplications((prev) =>
      prev.map((app) =>
        app.id === confirming.id ? { ...app, status: "APPROVED" } : app
      )
    );
    toast.success(`${confirming.name} approved`, {
      description: `${confirming.license} is verified and the profile is now live.`,
    });
    setConfirming(null);
  }

  function handleReject() {
    if (!rejecting) return;
    const reason = rejectReason.trim();
    if (reason.length < 10) {
      toast.error("Rejection reason required", {
        description: "Give the applicant at least a sentence of feedback.",
      });
      return;
    }
    setApplications((prev) =>
      prev.map((app) =>
        app.id === rejecting.id ? { ...app, status: "REJECTED" } : app
      )
    );
    toast.error(`${rejecting.name} rejected`, {
      description: "Feedback sent to the applicant by email.",
    });
    setRejecting(null);
    setRejectReason("");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doctor verification"
        description="Review licence numbers, degrees and BMDC records before specialists go live on Medora."
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)}>
          <TabsList>
            {TABS.map((item) => (
              <TabsTrigger key={item.value} value={item.value}>
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name or licence number"
            className="pl-8"
            aria-label="Search applications"
          />
        </div>
      </div>

      {/* Table */}
      <section className="rounded-2xl border border-border bg-card shadow-sm">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ShieldCheck className="size-7" />
            </span>
            <h3 className="mt-4 text-base font-bold text-foreground">
              No applications found
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Nothing matches this filter yet. Try another tab or clear the
              search to see the full verification queue.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Doctor
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Department
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Degree
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Licence
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Fee
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Submitted
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="px-4 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((app) => (
                <TableRow key={app.id}>
                  <TableCell className="px-4">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">
                        {initials(app.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-foreground">
                          {app.name}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {app.email}
                        </span>
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-semibold text-foreground">
                    {app.department}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {app.degree}
                  </TableCell>
                  <TableCell className="font-mono text-xs font-semibold text-foreground">
                    {app.license}
                  </TableCell>
                  <TableCell className="text-sm font-bold text-foreground">
                    ৳ {app.fee.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(app.submittedAt)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={app.status} />
                  </TableCell>
                  <TableCell className="px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setViewing(app)}
                      >
                        <Eye />
                        View
                      </Button>
                      {app.status === "PENDING_REVIEW" ? (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setConfirming(app)}
                          >
                            <BadgeCheck />
                            Approve
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setRejecting(app);
                              setRejectReason("");
                            }}
                          >
                            <XCircle />
                            Reject
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      {/* Full application detail */}
      <Dialog
        open={viewing !== null}
        onOpenChange={(open) => {
          if (!open) setViewing(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Application details</DialogTitle>
            <DialogDescription>
              Full submission from {viewing?.name} · {viewing?.id}
            </DialogDescription>
          </DialogHeader>

          {viewing ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-3">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-sm font-extrabold text-primary">
                  {initials(viewing.name)}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-bold text-foreground">
                      {viewing.name}
                    </p>
                    <StatusBadge status={viewing.status} />
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {viewing.email}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Department
                  </dt>
                  <dd className="mt-1 font-semibold text-foreground">
                    {viewing.department}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Experience
                  </dt>
                  <dd className="mt-1 font-semibold text-foreground">
                    {viewing.experience} years
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Degree
                  </dt>
                  <dd className="mt-1 font-semibold text-foreground">
                    {viewing.degree}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Licence no.
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-semibold text-foreground">
                    {viewing.license}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Consultation fee
                  </dt>
                  <dd className="mt-1 font-semibold text-foreground">
                    ৳ {viewing.fee.toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Submitted
                  </dt>
                  <dd className="mt-1 font-semibold text-foreground">
                    {formatDate(viewing.submittedAt)}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2 rounded-xl border border-border p-3 text-sm">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <Phone className="size-3.5" />
                  Contact
                </p>
                <p className="font-semibold text-foreground">{viewing.phone}</p>
                <p className="inline-flex items-start gap-1.5 text-muted-foreground">
                  <MapPin className="mt-0.5 size-3.5 shrink-0" />
                  {viewing.address}
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <GraduationCap className="size-3.5" />
                  Professional statement
                </p>
                <p className="text-sm leading-6 text-muted-foreground">
                  {viewing.bio}
                </p>
              </div>
            </div>
          ) : null}

          <DialogFooter className="sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setViewing(null)}
            >
              Close
            </Button>
            {viewing?.status === "PENDING_REVIEW" ? (
              <>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    setRejecting(viewing);
                    setRejectReason("");
                    setViewing(null);
                  }}
                >
                  <XCircle />
                  Reject
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setConfirming(viewing);
                    setViewing(null);
                  }}
                >
                  <BadgeCheck />
                  Approve
                </Button>
              </>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject with reason */}
      <Dialog
        open={rejecting !== null}
        onOpenChange={(open) => {
          if (!open) {
            setRejecting(null);
            setRejectReason("");
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject application</DialogTitle>
            <DialogDescription>
              {rejecting?.name} · {rejecting?.license} — the reason is shared
              with the applicant.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="reject-reason">Reason for rejection</Label>
            <Textarea
              id="reject-reason"
              value={rejectReason}
              onChange={(event) => setRejectReason(event.target.value)}
              placeholder="e.g. BMDC renewal certificate expired on 30 Nov 2026 — please re-upload the current certificate."
              className="min-h-28"
            />
            <p className="text-xs text-muted-foreground">
              Minimum 10 characters. This message is emailed to the applicant.
            </p>
          </div>

          <DialogFooter className="sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setRejecting(null);
                setRejectReason("");
              }}
            >
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleReject}>
              <XCircle />
              Reject application
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirming !== null}
        onOpenChange={(open) => {
          if (!open) setConfirming(null);
        }}
        title={`Approve ${confirming?.name ?? ""}?`}
        description={`${confirming?.name ?? "This doctor"} will be marked as a verified specialist (${confirming?.license ?? ""}) and the profile becomes visible to patients.`}
        confirmLabel="Approve"
        onConfirm={handleApprove}
      />
    </div>
  );
}
