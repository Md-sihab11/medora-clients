"use client";

import { LifeBuoy, MessageSquareText } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { useMyTickets } from "@/lib/hooks/support";

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-BD", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}

export default function OperatorTicketsPage() {
  const ticketsQuery = useMyTickets();
  const tickets = ticketsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="Support tickets" description="Your saved support requests and administrator replies, loaded from the Medora backend." />
      {ticketsQuery.isLoading ? <p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading your support tickets…</p>
      : ticketsQuery.isError ? <p className="rounded-xl border border-destructive/30 p-8 text-center text-sm text-destructive">{ticketsQuery.error.message}</p>
      : tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <LifeBuoy className="mx-auto size-9 text-muted-foreground" />
          <h2 className="mt-3 font-bold">No support tickets yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Create a support ticket from the Contact & Support page. It will appear here after the backend saves it.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <article key={ticket.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="font-bold text-foreground">{ticket.subject}</h2><p className="mt-1 text-xs text-muted-foreground">Ticket {compactId(ticket.id)} · {ticket.category} · {formatDate(ticket.createdAt)}</p></div>
                <StatusBadge status={ticket.status} />
              </div>
              <div className="mt-4 rounded-xl bg-muted/40 p-4"><p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Your message</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{ticket.message}</p></div>
              <div className="mt-3 rounded-xl border border-primary/20 bg-primary/5 p-4"><p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground"><MessageSquareText className="size-3.5" /> Latest administrator reply</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{ticket.adminReply ?? "No reply has been saved yet."}</p>{ticket.repliedAt ? <p className="mt-2 text-xs text-muted-foreground">Replied {formatDate(ticket.repliedAt)}</p> : null}</div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
