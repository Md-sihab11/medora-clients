"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, MessageSquareText, Send } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useCreateTicket } from "@/lib/hooks/support";
import type { TicketCategory } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const CATEGORIES: Record<TicketCategory, string> = {
  GENERAL: "General",
  BILLING: "Billing",
  APPOINTMENT: "Appointment",
  TECHNICAL: "Technical",
  OTHER: "Other",
};

export function ContactForm() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const createTicket = useCreateTicket();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<TicketCategory>("GENERAL");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (subject.trim().length < 5 || message.trim().length < 10) {
      toast.error("Add a subject and at least 10 characters of detail.");
      return;
    }

    createTicket.mutate(
      { subject: subject.trim(), category, message: message.trim() },
      {
        onSuccess: () => {
          toast.success("Support ticket saved to Medora");
          setSubmitted(true);
          setSubject("");
          setCategory("GENERAL");
          setMessage("");
        },
        onError: (error) => toast.error(error.message),
      }
    );
  }

  if (isLoading) {
    return <p className="mt-6 rounded-xl border border-border p-5 text-sm text-muted-foreground">Checking your Medora session…</p>;
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="mt-6 rounded-2xl border border-dashed border-border bg-muted/30 p-6">
        <h3 className="font-bold text-foreground">Sign in to contact support</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Support requests are saved against your Medora account. Sign in as a Patient or Doctor to create and track a ticket.</p>
        <Link href="/login" className="mt-4 inline-flex h-8 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground">Sign in</Link>
      </div>
    );
  }

  if (user.role !== "PATIENT" && user.role !== "DOCTOR") {
    return <p className="mt-6 rounded-xl border border-border p-5 text-sm text-muted-foreground">The support-ticket API is available to Patient and Doctor accounts.</p>;
  }

  return (
    <div className="mt-6 space-y-4">
      {submitted ? (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-sm font-bold text-foreground">Your ticket was submitted.</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">The saved request is linked to your account. You can view its current status and any reply in your support dashboard.</p>
          <Link href={user.role === "DOCTOR" ? "/dashboard/operator/tickets" : "/dashboard/patient/tickets"} className="mt-3 inline-flex h-7 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-xs font-medium hover:bg-muted">View my tickets</Link>
        </div>
      ) : null}

      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="rounded-xl bg-muted/40 p-3 text-xs text-muted-foreground">
          Signed in as <strong className="text-foreground">{user.name ?? user.email ?? user.role}</strong>. Your account details will be attached automatically.
        </div>
        <label className="block space-y-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Subject
          <Input required minLength={5} maxLength={120} value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="What do you need help with?" className="mt-1 normal-case tracking-normal" />
        </label>
        <label className="block space-y-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Category
          <Select value={category} onValueChange={(value) => setCategory(value as TicketCategory)}>
            <SelectTrigger className="mt-1 normal-case tracking-normal"><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(CATEGORIES).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
          </Select>
        </label>
        <label className="block space-y-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Message
          <Textarea required minLength={10} maxLength={3000} rows={6} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Describe the issue. Include an appointment ID if relevant." className="mt-1 resize-y normal-case tracking-normal" />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><MessageSquareText className="size-3.5 text-primary" /> Saved in your Medora account</p>
          <Button type="submit" disabled={createTicket.isPending} className="h-12 rounded-full px-6 text-sm font-bold">
            {createTicket.isPending ? <Loader2 className="animate-spin" /> : <Send className="size-4" />}
            {createTicket.isPending ? "Submitting…" : "Submit support ticket"}
          </Button>
        </div>
      </form>
    </div>
  );
}
