"use client";

import { useState } from "react";
import { MessageSquare, Plus, Send, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateTicket, useMyTickets } from "@/lib/hooks/support";
import type { TicketCategory } from "@/lib/types";

const CATEGORIES: Record<TicketCategory, string> = {
  GENERAL: "General",
  BILLING: "Billing",
  APPOINTMENT: "Appointment",
  TECHNICAL: "Technical",
  OTHER: "Other",
};
function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}
function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function PatientTicketsPage() {
  const ticketsQuery = useMyTickets();
  const createMutation = useCreateTicket();
  const [formOpen, setFormOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<TicketCategory>("GENERAL");
  const [message, setMessage] = useState("");
  const tickets = ticketsQuery.data ?? [];

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (subject.trim().length < 3 || message.trim().length < 10) {
      toast.error("Add a subject and a little more detail");
      return;
    }
    createMutation.mutate(
      { subject: subject.trim(), category, message: message.trim() },
      {
        onSuccess: () => {
          toast.success("Support ticket saved");
          setSubject("");
          setCategory("GENERAL");
          setMessage("");
          setFormOpen(false);
        },
        onError: (error) => toast.error(error.message),
      }
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Support tickets" description="Your support requests are stored in the Medora backend. Replies and status updates appear on the ticket record." actions={<Button type="button" onClick={() => setFormOpen((open) => !open)}><Plus /> New ticket</Button>} />

      {formOpen ? <form onSubmit={submit} className="space-y-4 rounded-2xl border border-primary/20 bg-card p-5">
        <div className="flex items-center justify-between gap-3"><h2 className="font-bold">Create support ticket</h2><Button type="button" variant="ghost" size="icon" onClick={() => setFormOpen(false)}><X /></Button></div>
        <label className="block space-y-1.5 text-xs font-semibold">Subject<Input required minLength={3} maxLength={160} value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="What do you need help with?" /></label>
        <label className="block space-y-1.5 text-xs font-semibold">Category
          <Select value={category} onValueChange={(value) => setCategory(value as TicketCategory)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(CATEGORIES).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
          </Select>
        </label>
        <label className="block space-y-1.5 text-xs font-semibold">Message<Textarea required minLength={10} maxLength={4000} rows={5} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Describe the issue in detail…" /></label>
        <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button><Button type="submit" disabled={createMutation.isPending}><Send /> {createMutation.isPending ? "Submitting…" : "Submit ticket"}</Button></div>
      </form> : null}

      {ticketsQuery.isLoading ? <p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading your support tickets…</p>
      : ticketsQuery.isError ? <p className="rounded-xl border border-destructive/30 p-8 text-center text-sm text-destructive">{ticketsQuery.error.message}</p>
      : tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <MessageSquare className="mx-auto size-9 text-muted-foreground" />
          <h2 className="mt-3 font-bold">No support tickets yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Create a ticket above and it will appear here after the backend saves it.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => <article key={ticket.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h2 className="font-bold">{ticket.subject}</h2><p className="mt-1 text-xs text-muted-foreground">Ticket {compactId(ticket.id)} · {CATEGORIES[ticket.category]} · Created {formatDate(ticket.createdAt)}</p></div>
              <StatusBadge status={ticket.status} />
            </div>
            <div className="mt-4 rounded-xl bg-muted/40 p-4"><p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Your message</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{ticket.message}</p></div>
            <div className="mt-3 rounded-xl border border-primary/20 bg-primary/5 p-4"><p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Medora reply</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{ticket.adminReply ?? "No reply yet."}</p>{ticket.repliedAt ? <p className="mt-2 text-xs text-muted-foreground">Replied {formatDate(ticket.repliedAt)}</p> : null}</div>
          </article>)}
        </div>
      )}
    </div>
  );
}
