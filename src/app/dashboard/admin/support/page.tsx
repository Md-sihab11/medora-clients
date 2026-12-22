"use client";

import { useEffect, useMemo, useState } from "react";
import { Inbox, MessageSquareText, Send } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAdminUsers } from "@/lib/hooks/admin";
import { useAdminTickets, useUpdateTicket } from "@/lib/hooks/support";
import type { SupportTicket } from "@/lib/types";

type TicketStatus = SupportTicket["status"];
const TABS: { value: TicketStatus; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
];
function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function AdminSupportPage() {
  const [tab, setTab] = useState<TicketStatus>("OPEN");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [statusDraft, setStatusDraft] = useState<TicketStatus>("OPEN");

  const ticketsQuery = useAdminTickets({ page: 1, status: tab });
  const usersQuery = useAdminUsers({ page: 1, limit: 100 });
  const updateMutation = useUpdateTicket();
  const tickets = ticketsQuery.data?.items ?? [];
  const userNames = new Map((usersQuery.data?.items ?? []).map((user) => [user.id, user.name]));

  useEffect(() => {
    if (!tickets.some((ticket) => ticket.id === selectedId)) {
      setSelectedId(tickets[0]?.id ?? null);
    }
  }, [tickets, selectedId]);

  const selected = useMemo(() => tickets.find((ticket) => ticket.id === selectedId) ?? null, [tickets, selectedId]);

  useEffect(() => {
    if (selected) setStatusDraft(selected.status);
  }, [selected]);

  function handleSend() {
    if (!selected) return;
    const message = reply.trim();
    if (message.length < 2) {
      toast.error("Write a reply first");
      return;
    }
    updateMutation.mutate(
      { id: selected.id, status: statusDraft, adminReply: message },
      {
        onSuccess: () => {
          toast.success("Support ticket updated");
          setReply("");
        },
        onError: (error) => toast.error(error.message),
      }
    );
  }

  function updateStatusOnly(next: TicketStatus) {
    if (!selected) return;
    setStatusDraft(next);
    updateMutation.mutate(
      { id: selected.id, status: next },
      {
        onSuccess: () => toast.success("Ticket status updated"),
        onError: (error) => toast.error(error.message),
      }
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Support inbox" description="Real patient and doctor support tickets retrieved from the backend. Each ticket stores one original message and an optional admin reply." />
      <Tabs value={tab} onValueChange={(value) => { setTab(value as TicketStatus); setSelectedId(null); }}>
        <TabsList>
          {TABS.map((item) => <TabsTrigger key={item.value} value={item.value}>{item.label}</TabsTrigger>)}
        </TabsList>
      </Tabs>

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <section className="space-y-3">
          {ticketsQuery.isLoading ? <p className="rounded-xl border border-border p-6 text-sm text-muted-foreground">Loading support tickets…</p>
          : ticketsQuery.isError ? <p className="rounded-xl border border-destructive/30 p-6 text-sm text-destructive">{ticketsQuery.error.message}</p>
          : tickets.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <Inbox className="size-8 text-muted-foreground" />
              <h3 className="mt-3 font-bold">No tickets in this status</h3>
              <p className="mt-1 text-sm text-muted-foreground">The backend has no support tickets in this tab.</p>
            </div>
          ) : tickets.map((ticket) => (
            <button key={ticket.id} type="button" onClick={() => setSelectedId(ticket.id)} className={`w-full rounded-2xl border p-4 text-left transition ${ticket.id === selectedId ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border bg-card hover:border-primary/40"}`}>
              <span className="block truncate text-sm font-bold">{ticket.subject}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{userNames.get(ticket.userId) ?? ticket.userId} · {ticket.category}</span>
              <span className="mt-2 flex items-center justify-between gap-2"><StatusBadge status={ticket.status} /><span className="text-[11px] text-muted-foreground">{formatDate(ticket.createdAt)}</span></span>
            </button>
          ))}
        </section>

        <section className="min-w-0 rounded-2xl border border-border bg-card shadow-sm">
          {selected ? (
            <>
              <div className="border-b border-border px-5 py-4">
                <h2 className="text-base font-extrabold">{selected.subject}</h2>
                <p className="mt-1 text-xs text-muted-foreground">Ticket {selected.id} · {userNames.get(selected.userId) ?? selected.userId} · {selected.category} · Opened {formatDate(selected.createdAt)}</p>
                <div className="mt-3 flex items-center gap-3">
                  <StatusBadge status={selected.status} />
                  <Select value={statusDraft} onValueChange={(value) => updateStatusOnly(value as TicketStatus)}>
                    <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPEN">Open</SelectItem><SelectItem value="IN_PROGRESS">In progress</SelectItem><SelectItem value="RESOLVED">Resolved</SelectItem><SelectItem value="CLOSED">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-4 px-5 py-5">
                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Original request</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{selected.message}</p>
                  {selected.appointmentId ? <p className="mt-3 text-xs text-muted-foreground">Related appointment: {selected.appointmentId}</p> : null}
                </div>
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Latest admin reply</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{selected.adminReply ?? "No reply has been saved yet."}</p>
                  {selected.repliedAt ? <p className="mt-2 text-xs text-muted-foreground">Replied {formatDate(selected.repliedAt)}</p> : null}
                </div>
              </div>
              <div className="border-t border-border px-5 py-4">
                <label htmlFor="ticket-reply" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Save admin reply</label>
                <Textarea id="ticket-reply" value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Write the reply to save on this ticket…" rows={4} className="mt-2" />
                <div className="mt-3 flex justify-end">
                  <Button type="button" onClick={handleSend} disabled={reply.trim().length < 2 || updateMutation.isPending}><Send /> Save reply and status</Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex min-h-80 flex-col items-center justify-center px-6 py-16 text-center">
              <MessageSquareText className="size-8 text-muted-foreground" />
              <h3 className="mt-3 font-bold">Select a support ticket</h3>
              <p className="mt-1 text-sm text-muted-foreground">Choose a real ticket returned by the backend.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
