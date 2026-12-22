"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CornerDownLeft,
  Inbox,
  MessageSquareText,
  Send,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with live React Query hooks.
 */
type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
type Priority = "HIGH" | "MEDIUM" | "LOW";

type Message = {
  id: string;
  author: string;
  authorRole: "Patient" | "Doctor" | "Medora Support";
  time: string;
  body: string;
};

type Ticket = {
  id: string;
  subject: string;
  requester: string;
  requesterRole: "Patient" | "Doctor";
  priority: Priority;
  status: TicketStatus;
  createdAt: string;
  lastReply: string;
  messages: Message[];
};

const SAMPLE_TICKETS: Ticket[] = [
  {
    id: "TKT-341",
    subject: "Refund not received for cancelled visit",
    requester: "Tanvir Ahmed",
    requesterRole: "Patient",
    priority: "HIGH",
    status: "OPEN",
    createdAt: "2026-12-20",
    lastReply: "18 minutes ago",
    messages: [
      {
        id: "MSG-1",
        author: "Tanvir Ahmed",
        authorRole: "Patient",
        time: "20 Dec, 09:12 AM",
        body: "I cancelled appointment APT-1036 two days ago because the doctor was unavailable, but my card was still charged ৳ 800. When will the refund arrive?",
      },
      {
        id: "MSG-2",
        author: "Tanvir Ahmed",
        authorRole: "Patient",
        time: "Today, 09:44 AM",
        body: "My bank says they have not received any refund instruction yet. Transaction reference is TXN-8836.",
      },
    ],
  },
  {
    id: "TKT-338",
    subject: "Cannot update BMDC licence number on profile",
    requester: "Dr. Nusrat Jahan",
    requesterRole: "Doctor",
    priority: "MEDIUM",
    status: "IN_PROGRESS",
    createdAt: "2026-12-19",
    lastReply: "2 hours ago",
    messages: [
      {
        id: "MSG-3",
        author: "Dr. Nusrat Jahan",
        authorRole: "Doctor",
        time: "19 Dec, 04:05 PM",
        body: "The profile form rejects my new licence number BMDC-D-31877 with the message “invalid format”, even though it matches the card exactly.",
      },
      {
        id: "MSG-4",
        author: "Rashedul Karim",
        authorRole: "Medora Support",
        time: "Today, 08:30 AM",
        body: "Thanks for flagging this — we found a validation bug affecting licence numbers that contain a letter segment. A fix is in review and we will confirm here once it ships.",
      },
    ],
  },
  {
    id: "TKT-335",
    subject: "Video consultation link never arrived",
    requester: "Mehjabin Chowdhury",
    requesterRole: "Patient",
    priority: "HIGH",
    status: "OPEN",
    createdAt: "2026-12-19",
    lastReply: "5 hours ago",
    messages: [
      {
        id: "MSG-5",
        author: "Mehjabin Chowdhury",
        authorRole: "Patient",
        time: "19 Dec, 11:20 AM",
        body: "My appointment APT-1039 with Dr. Sneha Das was at 11:00 AM but no video link was sent by SMS or email. I waited 20 minutes and then left.",
      },
    ],
  },
  {
    id: "TKT-331",
    subject: "Prescription PDF downloads as a blank page",
    requester: "Dr. Kamrul Hasan",
    requesterRole: "Doctor",
    priority: "MEDIUM",
    status: "RESOLVED",
    createdAt: "2026-12-17",
    lastReply: "Yesterday",
    messages: [
      {
        id: "MSG-6",
        author: "Dr. Kamrul Hasan",
        authorRole: "Doctor",
        time: "17 Dec, 02:15 PM",
        body: "When I export a prescription for APT-1034 the PDF opens but every page is blank. Chrome preview works fine, only the downloaded file is affected.",
      },
      {
        id: "MSG-7",
        author: "Rashedul Karim",
        authorRole: "Medora Support",
        time: "18 Dec, 10:02 AM",
        body: "A font-embedding issue in the export service has been patched. Please try downloading the same prescription again — it should render correctly now.",
      },
      {
        id: "MSG-8",
        author: "Dr. Kamrul Hasan",
        authorRole: "Doctor",
        time: "18 Dec, 12:40 PM",
        body: "Confirmed, the PDF downloads with full content now. Thank you!",
      },
    ],
  },
  {
    id: "TKT-328",
    subject: "Change registered phone number",
    requester: "Sabbir Rahman",
    requesterRole: "Patient",
    priority: "LOW",
    status: "CLOSED",
    createdAt: "2026-12-14",
    lastReply: "4 days ago",
    messages: [
      {
        id: "MSG-9",
        author: "Sabbir Rahman",
        authorRole: "Patient",
        time: "14 Dec, 06:30 PM",
        body: "I changed my SIM and need to update the phone number on my account from +8801712-000000 to +8801913-445566.",
      },
      {
        id: "MSG-10",
        author: "Rashedul Karim",
        authorRole: "Medora Support",
        time: "15 Dec, 09:15 AM",
        body: "The number has been updated after OTP verification. Closing this ticket — reply any time if anything else comes up.",
      },
    ],
  },
  {
    id: "TKT-324",
    subject: "Slot timings shown in the wrong timezone",
    requester: "Dr. Imran Hossain",
    requesterRole: "Doctor",
    priority: "LOW",
    status: "RESOLVED",
    createdAt: "2026-12-12",
    lastReply: "6 days ago",
    messages: [
      {
        id: "MSG-11",
        author: "Dr. Imran Hossain",
        authorRole: "Doctor",
        time: "12 Dec, 08:00 AM",
        body: "My evening slots appear one hour early for patients booking from Chattogram. I publish slots in Asia/Dhaka time.",
      },
      {
        id: "MSG-12",
        author: "Rashedul Karim",
        authorRole: "Medora Support",
        time: "13 Dec, 11:45 AM",
        body: "Slot display now follows Asia/Dhaka for every patient regardless of device settings. Marking as resolved.",
      },
    ],
  },
];

const TABS: { value: TicketStatus; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
];

const PRIORITY_STYLES: Record<Priority, string> = {
  HIGH: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-400/20",
  MEDIUM: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-400/20",
  LOW: "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/20",
};

function initials(name: string) {
  return name
    .replace(/^Dr\.\s*/, "")
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function AdminSupportPage() {
  const [tab, setTab] = useState<TicketStatus>("OPEN");
  const [tickets, setTickets] = useState(SAMPLE_TICKETS);
  const [selectedId, setSelectedId] = useState<string | null>(SAMPLE_TICKETS[0].id);
  const [reply, setReply] = useState("");
  const [statusDraft, setStatusDraft] = useState<TicketStatus>("OPEN");

  const filtered = useMemo(
    () => tickets.filter((ticket) => ticket.status === tab),
    [tickets, tab]
  );

  const selected = useMemo(
    () => tickets.find((ticket) => ticket.id === selectedId) ?? null,
    [tickets, selectedId]
  );

  function selectTicket(ticket: Ticket) {
    setSelectedId(ticket.id);
    setReply("");
    setStatusDraft(ticket.status);
  }

  function handleSend() {
    if (!selected) return;
    const body = reply.trim();
    if (body.length < 2) {
      toast.error("Write a reply first", {
        description: "The message box is empty.",
      });
      return;
    }

    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === selected.id
          ? {
              ...ticket,
              status: statusDraft,
              lastReply: "Just now",
              messages: [
                ...ticket.messages,
                {
                  id: `MSG-${Date.now()}`,
                  author: "Rashedul Karim",
                  authorRole: "Medora Support" as const,
                  time: "Just now",
                  body,
                },
              ],
            }
          : ticket
      )
    );

    toast.success("Reply sent", {
      description: `${selected.id} marked as ${
        TABS.find((entry) => entry.value === statusDraft)?.label.toLowerCase() ?? statusDraft
      }.`,
    });

    setReply("");
    if (statusDraft !== tab) {
      setSelectedId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support inbox"
        description="Patient and doctor tickets — reply, resolve and keep the queue moving."
      />

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        {/* Ticket list */}
        <div className="space-y-4">
          <Tabs value={tab} onValueChange={(value) => setTab(value as TicketStatus)}>
            <TabsList className="w-full justify-start overflow-x-auto">
              {TABS.map((item) => (
                <TabsTrigger key={item.value} value={item.value}>
                  {item.label}
                  <span className="ml-1 rounded-full bg-muted px-1.5 text-[10px] font-bold text-muted-foreground">
                    {tickets.filter((ticket) => ticket.status === item.value).length}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Inbox className="size-7" />
              </span>
              <h3 className="mt-4 text-base font-bold text-foreground">
                Nothing in this tab
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
                No tickets with this status right now. Try another tab — new
                requests arrive at the top of Open.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {filtered.map((ticket) => {
                const active = ticket.id === selectedId;

                return (
                  <li key={ticket.id}>
                    <button
                      type="button"
                      onClick={() => selectTicket(ticket)}
                      aria-pressed={active}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        active
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-foreground">
                            {ticket.subject}
                          </span>
                          <span className="mt-1 block text-xs text-muted-foreground">
                            {ticket.id} · {ticket.requester} ({ticket.requesterRole})
                          </span>
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset ${PRIORITY_STYLES[ticket.priority]}`}
                        >
                          {ticket.priority}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <StatusBadge status={ticket.status} />
                        <span className="text-[11px] font-semibold text-muted-foreground">
                          Last reply {ticket.lastReply}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Detail panel */}
        <div className="min-w-0">
          {selected ? (
            <section className="flex h-full flex-col rounded-2xl border border-border bg-card shadow-sm">
              <div className="border-b border-border px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-base font-extrabold text-foreground">
                        {selected.subject}
                      </h2>
                      <StatusBadge status={selected.status} />
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset ${PRIORITY_STYLES[selected.priority]}`}
                      >
                        {selected.priority} PRIORITY
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {selected.id} · opened by {selected.requester} (
                      {selected.requesterRole}) on {selected.createdAt}
                    </p>
                  </div>
                </div>
              </div>

              {/* Message thread */}
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                {selected.messages.map((message) => {
                  const fromSupport = message.authorRole === "Medora Support";

                  return (
                    <article
                      key={message.id}
                      className={`flex gap-3 ${fromSupport ? "sm:flex-row-reverse" : ""}`}
                    >
                      <span
                        className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                          fromSupport
                            ? "bg-primary text-primary-foreground"
                            : "bg-primary/10 text-primary"
                        }`}
                      >
                        {initials(message.author)}
                      </span>
                      <div
                        className={`max-w-xl rounded-2xl border p-3.5 ${
                          fromSupport
                            ? "border-primary/20 bg-primary/5"
                            : "border-border bg-muted/40"
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-sm font-bold text-foreground">
                            {message.author}
                          </span>
                          <span className="text-[11px] font-semibold text-muted-foreground">
                            {message.authorRole}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            · {message.time}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                          {message.body}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Reply box */}
              <div className="border-t border-border px-5 py-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1 space-y-1.5">
                    <label
                      htmlFor="ticket-reply"
                      className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                    >
                      Reply to {selected.requester}
                    </label>
                    <Textarea
                      id="ticket-reply"
                      value={reply}
                      onChange={(event) => setReply(event.target.value)}
                      placeholder="Type your response — the requester is notified by email…"
                      className="min-h-24"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Select
                      value={statusDraft}
                      onValueChange={(value) => setStatusDraft(value as TicketStatus)}
                    >
                      <SelectTrigger className="w-full sm:w-44" aria-label="Ticket status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="OPEN">Open</SelectItem>
                        <SelectItem value="IN_PROGRESS">In progress</SelectItem>
                        <SelectItem value="RESOLVED">Resolved</SelectItem>
                        <SelectItem value="CLOSED">Closed</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button type="button" onClick={handleSend}>
                      <Send />
                      Send reply
                    </Button>
                  </div>
                </div>

                <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <CornerDownLeft className="size-3" />
                  Changing the status applies as soon as the reply is sent.
                </p>
              </div>
            </section>
          ) : (
            <div className="flex h-full min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <MessageSquareText className="size-7" />
              </span>
              <h3 className="mt-4 text-base font-bold text-foreground">
                Select a ticket
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                Choose a conversation from the list to read the full thread and
                reply. Tickets move between tabs as their status changes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
