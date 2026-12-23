"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, Eye, GraduationCap, Search, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useClinics, useDepartments, usePendingDoctors, useReviewDoctorApplication } from "@/lib/hooks/admin";
import type { DoctorApplication } from "@/lib/types";

function initials(name: string) {
  return name.replace(/^Dr\\.\\s*/, "").split(" ").filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}
function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminDoctorsPage() {
  const [query, setQuery] = useState("");
  const [viewing, setViewing] = useState<DoctorApplication | null>(null);
  const [confirming, setConfirming] = useState<DoctorApplication | null>(null);
  const [rejecting, setRejecting] = useState<DoctorApplication | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const pendingQuery = usePendingDoctors();
  const departmentsQuery = useDepartments();
  const clinicsQuery = useClinics();
  const reviewMutation = useReviewDoctorApplication();

  const applications = pendingQuery.data ?? [];
  const departmentNames = new Map((departmentsQuery.data ?? []).map((item) => [item.id, item.name]));
  const clinicNames = new Map((clinicsQuery.data ?? []).map((item) => [item.id, item.name]));
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter((app) =>
      !q || (app.name ?? "").toLowerCase().includes(q) || app.licenseNumber.toLowerCase().includes(q)
    );
  }, [applications, query]);

  function review(application: DoctorApplication, status: "APPROVED" | "REJECTED", note?: string) {
    reviewMutation.mutate(
      { id: application.id, status, note },
      {
        onSuccess: () => {
          toast.success(`${application.name ?? "Doctor"} ${status.toLowerCase()}`);
          setConfirming(null);
          setRejecting(null);
          setRejectReason("");
          setViewing(null);
        },
        onError: (error) => toast.error(error.message),
      }
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Doctor verification" description="Pending applications retrieved from the Medora backend. Approvals and rejections are saved to MongoDB." />
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or licence number" className="pl-8" />
        </div>
        <span className="text-sm font-semibold text-muted-foreground">{applications.length} pending</span>
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {pendingQuery.isLoading ? <p className="p-8 text-center text-sm text-muted-foreground">Loading applications…</p>
        : pendingQuery.isError ? <p className="p-8 text-center text-sm text-destructive">{pendingQuery.error.message}</p>
        : filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <ShieldCheck className="size-9 text-muted-foreground" />
            <h3 className="mt-3 font-bold">No pending applications</h3>
            <p className="mt-1 text-sm text-muted-foreground">The backend currently has no pending doctor applications matching this search.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((app) => (
              <article key={app.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  {app.avatarUrl ? <img src={app.avatarUrl} alt={app.name ?? "Doctor"} className="size-12 shrink-0 rounded-full object-cover" /> : <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{initials(app.name ?? "Doctor")}</span>}
                  <div className="min-w-0">
                    <h2 className="font-bold text-foreground">{app.name ?? "Name unavailable"}</h2>
                    <p className="text-xs text-muted-foreground">{app.email ?? "Email unavailable"} · Submitted {formatDate(app.createdAt)}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{departmentNames.get(app.departmentId) ?? "Department unavailable"} · {app.experienceYears} years · ৳{app.consultationFee.toLocaleString()}</p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">Licence: {app.licenseNumber}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={app.verificationStatus} />
                  <Button type="button" size="sm" variant="outline" onClick={() => setViewing(app)}><Eye /> View details</Button>
                  <Button type="button" size="sm" onClick={() => setConfirming(app)}><BadgeCheck /> Approve</Button>
                  <Button type="button" size="sm" variant="destructive" onClick={() => setRejecting(app)}><XCircle /> Reject</Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="text-xs text-muted-foreground">The current backend exposes the pending-applications endpoint only. Approved and rejected application history is not available from the API, so this screen does not fabricate those records.</p>

      <Dialog open={viewing !== null} onOpenChange={(open) => { if (!open) setViewing(null); }}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader><DialogTitle>Doctor application</DialogTitle><DialogDescription>Details returned by the backend.</DialogDescription></DialogHeader>
          {viewing ? (
            <div className="space-y-3 text-sm">
              <p><strong>Name:</strong> {viewing.name ?? "Not provided"}</p>
              <p><strong>Email:</strong> {viewing.email ?? "Not provided"}</p>
              <p><strong>Department:</strong> {departmentNames.get(viewing.departmentId) ?? viewing.departmentId}</p>
              <p><strong>Clinics:</strong> {viewing.clinicIds.map((id) => clinicNames.get(id) ?? id).join(", ") || "None"}</p>
              <p><strong>Qualifications:</strong> {viewing.qualifications.join(", ")}</p>
              <p><strong>Experience:</strong> {viewing.experienceYears} years</p>
              <p><strong>Consultation fee:</strong> ৳{viewing.consultationFee.toLocaleString()}</p>
              <p><strong>BMDC licence:</strong> {viewing.licenseNumber}</p>
              {viewing.licenseDocumentUrl ? <p><strong>Submitted document:</strong> <a href={viewing.licenseDocumentUrl} target="_blank" rel="noreferrer" className="font-semibold text-primary underline">{viewing.licenseDocumentName ?? "Open licence / certificate scan"}</a></p> : <p className="text-destructive">No licence document was attached to this application.</p>}
              <p className="whitespace-pre-wrap"><strong>Bio:</strong> {viewing.bio}</p>
            </div>
          ) : null}
          <DialogFooter><Button type="button" variant="outline" onClick={() => setViewing(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirming !== null}
        onOpenChange={(open) => { if (!open) setConfirming(null); }}
        title={`Approve ${confirming?.name ?? "this doctor"}?`}
        description="The backend will approve this application and publish the doctor profile."
        confirmLabel="Approve doctor"
        onConfirm={() => { if (confirming) review(confirming, "APPROVED"); }}
      />

      <Dialog open={rejecting !== null} onOpenChange={(open) => { if (!open) { setRejecting(null); setRejectReason(""); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Reject application</DialogTitle><DialogDescription>Add a clear reason. This note is saved with the backend application.</DialogDescription></DialogHeader>
          <Textarea value={rejectReason} onChange={(event) => setRejectReason(event.target.value)} placeholder="Reason for rejection…" rows={4} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setRejecting(null)}>Cancel</Button>
            <Button type="button" variant="destructive" disabled={rejectReason.trim().length < 10 || reviewMutation.isPending} onClick={() => { if (rejecting) review(rejecting, "REJECTED", rejectReason.trim()); }}>Reject application</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {reviewMutation.isPending ? <p className="text-xs text-muted-foreground">Saving review decision…</p> : null}
    </div>
  );
}
