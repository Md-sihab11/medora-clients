"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, MessageSquare, Plus, Send } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

type TicketMessage = {
  from: "You" | "Medora Support";
  at: string;
  body: string;
};

type Ticket = {
  id: string;
  subject: string;
  category: string;
  status: TicketStatus;
  lastUpdated: string;
  messages: TicketMessage[];
};

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with live React Query hooks.
 */
const SAMPLE_TICKETS: Ticket[] = [
  {
    id: "TKT-318",
    subject: "Refund not received for cancelled appointment",
    category: "Billing & payments",
    status: "IN_PROGRESS",
    lastUpdated: "2026-12-21",
    messages: [
      {
        from: "You",
        at: "20 Dec, 09:12 AM",
        body: "I cancelled APT-1024 on 26 November but the ৳800 refund has not reached my bKash account yet.",
      },
      {
        from: "Medora Support",
        at: "21 Dec, 11:40 AM",
        body: "Thanks for the details — we have escalated this to our payments team and expect an update within 24 hours.",
      },
    ],
  },
  {
    id: "TKT-311",
    subject: "Video call keeps dropping on 3G",
    category: "Technical issue",
    status: "OPEN",
    lastUpdated: "2026-12-19",
    messages: [
      {
        from: "You",
        at: "19 Dec, 08:05 PM",
        body: "My consultation with Dr. Farhana Rahman disconnected twice during the call. I was using a stable 3G connection in Mirpur.",
      },
    ],
  },
  {
    id: "TKT-296",
    subject: "Change registered phone number",
    category: "Account & profile",
    status: "RESOLVED",
    lastUpdated: "2026-12-14",
    messages: [
      {
        from: "You",
        at: "13 Dec, 02:20 PM",
        body: "Please update my registered number from 01712-XXXXXX to 01934-XXXXXX — I no longer use the old SIM.",
      },
      {
        from: "Medora Support",
        at: "14 Dec, 10:02 AM",
        body: "Your number has been updated and an OTP was sent to the new one for verification. Anything else we can help with?",
      },
    ],
  },
  {
    id: "TKT-287",
    subject: "Invoice needed for tax submission",
    category: "Billing & payments",
    status: "CLOSED",
    lastUpdated: "2026-12-02",
    messages: [
      {
        from: "You",
        at: "01 Dec, 04:45 PM",
        body: "I need a consolidated invoice of all my consultations for the last fiscal year.",
      },
      {
        from: "Medora Support",
        at: "02 Dec, 09:30 AM",
        body: "The FY invoice has been emailed to nusrat.jahan@example.com. Closing this ticket now.",
      },
    ],
  },
];

const CATEGORY_LABELS: Record<string, string> = {
  BILLING: "Billing & payments",
  TECHNICAL: "Technical issue",
  APPOINTMENT: "Appointment help",
  ACCOUNT: "Account & profile",
  OTHER: "Other",
};

const ticketSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(5, "Subject must be at least 5 characters")
    .max(120, "Keep the subject under 120 characters"),
  category: z.enum(["BILLING", "TECHNICAL", "APPOINTMENT", "ACCOUNT", "OTHER"]),
  message: z
    .string()
    .trim()
    .min(20, "Describe the issue in at least 20 characters")
    .max(1000, "Keep the message under 1000 characters"),
});

type TicketFormValues = z.infer<typeof ticketSchema>;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function PatientTicketsPage() {
  const [tickets, setTickets] = useState(SAMPLE_TICKETS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<TicketFormValues>({
    resolver: zodResolver(ticketSchema),
    defaultValues: { subject: "", category: "BILLING", message: "" },
  });

  const selectedCategory = watch("category");

  const closeDialog = (open: boolean) => {
    setDialogOpen(open);
    if (!open && !submitting) reset();
  };

  const onSubmit = (values: TicketFormValues) => {
    setSubmitting(true);

    const now = new Date();
    const newTicket: Ticket = {
      id: `TKT-${320 + tickets.length}`,
      subject: values.subject,
      category: CATEGORY_LABELS[values.category],
      status: "OPEN",
      lastUpdated: now.toISOString().slice(0, 10),
      messages: [
        {
          from: "You",
          at: now.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
          }) +
            ", " +
            now.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
            }),
          body: values.message,
        },
      ],
    };

    setTickets((prev) => [newTicket, ...prev]);
    setSubmitting(false);
    reset();
    setDialogOpen(false);
    toast.success("Ticket created", {
      description: `${newTicket.id} — our support team replies within 24 hours.`,
    });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Support tickets"
        description="Reach the Medora care team about billing, appointments or technical problems — every reply is tracked here."
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus />
            New ticket
          </Button>
        }
      />

      {tickets.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No support tickets"
          description="If something ever goes wrong — a failed payment, a call that drops — open a ticket and our team will get back to you within 24 hours."
        />
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <article
              key={ticket.id}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-foreground">
                      {ticket.subject}
                    </h2>
                    <StatusBadge status={ticket.status} />
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {ticket.id} · {ticket.category} · Updated{" "}
                    {formatDate(ticket.lastUpdated)}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    toast.info("Conversation", {
                      description: `Opening the full thread for ${ticket.id} — live replies arrive in phase 2.`,
                    })
                  }
                >
                  View thread
                </Button>
              </div>

              <div className="mt-4 space-y-2 border-t border-border pt-4">
                {ticket.messages.slice(-2).map((message, index) => (
                  <div
                    key={`${ticket.id}-${index}`}
                    className={`rounded-xl px-4 py-3 ${
                      message.from === "You"
                        ? "bg-muted/60"
                        : "bg-primary/5 ring-1 ring-inset ring-primary/15"
                    }`}
                  >
                    <p className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      {message.from}
                      <span className="font-semibold normal-case tracking-normal">
                        {message.at}
                      </span>
                    </p>
                    <p className="mt-1 text-sm leading-6 text-foreground">
                      {message.body}
                    </p>
                  </div>
                ))}
                {ticket.messages.length > 2 ? (
                  <p className="text-right text-xs font-bold text-primary">
                    +{ticket.messages.length - 2} earlier messages
                  </p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* New ticket dialog */}
      <Dialog open={dialogOpen} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Open a new ticket</DialogTitle>
            <DialogDescription>
              Tell us what went wrong — include appointment IDs or transaction
              numbers so we can act faster.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="ticket-subject"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Subject
              </label>
              <Input
                id="ticket-subject"
                type="text"
                placeholder="e.g. Refund missing for appointment APT-1024"
                aria-invalid={Boolean(errors.subject)}
                {...register("subject")}
              />
              {errors.subject ? (
                <p className="mt-1.5 text-xs font-semibold text-rose-600">
                  {errors.subject.message}
                </p>
              ) : null}
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Category
              </span>
              <Select
                value={selectedCategory}
                onValueChange={(value) =>
                  setValue("category", value as TicketFormValues["category"], {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="w-full" aria-label="Ticket category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BILLING">Billing & payments</SelectItem>
                  <SelectItem value="TECHNICAL">Technical issue</SelectItem>
                  <SelectItem value="APPOINTMENT">Appointment help</SelectItem>
                  <SelectItem value="ACCOUNT">Account & profile</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label
                htmlFor="ticket-message"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Message
              </label>
              <Textarea
                id="ticket-message"
                rows={5}
                placeholder="Describe the issue in detail…"
                aria-invalid={Boolean(errors.message)}
                {...register("message")}
              />
              {errors.message ? (
                <p className="mt-1.5 text-xs font-semibold text-rose-600">
                  {errors.message.message}
                </p>
              ) : null}
            </div>

            <DialogFooter className="sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => closeDialog(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Loader2 className="animate-spin" /> : <Send />}
                {submitting ? "Submitting…" : "Submit ticket"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
