"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, MessageSquareText, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  subject: z.string().trim().min(3, "Add a short subject").max(120),
  message: z
    .string()
    .trim()
    .min(20, "Tell us a little more (at least 20 characters)")
    .max(2000),
});

type ContactValues = z.infer<typeof contactSchema>;

const SUBJECTS = [
  "Booking or appointment change",
  "Payment, receipt or refund",
  "Specialist application & verification",
  "Account access problems",
  "Report a bug or give feedback",
];

export function ContactForm() {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const onSubmit = async (values: ContactValues) => {
    setSubmitting(true);
    try {
      // Phase 2: POST /api/support/tickets with the session cookie.
      await new Promise((resolve) => setTimeout(resolve, 700));
      toast.success("Message sent", {
        description: `Thanks ${values.name.split(" ")[0]} — our team will reply to ${values.email} within 24 hours.`,
      });
      reset();
    } finally {
      setSubmitting(false);
    }
  };

  const fieldError = (key: keyof ContactValues) =>
    errors[key] ? (
      <p className="mt-1.5 text-xs font-semibold text-rose-600">
        {errors[key]?.message}
      </p>
    ) : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
          >
            Your name
          </label>
          <Input
            id="contact-name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Nusrat Jahan"
            className="h-12"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          {fieldError("name")}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
          >
            Email address
          </label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="h-12"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {fieldError("email")}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
        >
          Subject
        </label>
        <Input
          id="contact-subject"
          type="text"
          placeholder="e.g. Receipt missing for appointment APT-1042"
          className="h-12"
          aria-invalid={Boolean(errors.subject)}
          {...register("subject")}
        />
        {fieldError("subject")}

        <div className="mt-2 flex flex-wrap gap-2">
          {SUBJECTS.map((subject) => (
            <button
              key={subject}
              type="button"
              onClick={() => {
                const field = document.getElementById(
                  "contact-subject"
                ) as HTMLInputElement | null;
                if (field) {
                  field.value = subject;
                  field.dispatchEvent(new Event("input", { bubbles: true }));
                }
              }}
              className="rounded-full border border-border bg-muted px-3 py-1.5 text-[11px] font-bold text-muted-foreground transition hover:border-primary/40 hover:text-primary"
            >
              {subject}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
        >
          Message
        </label>
        <Textarea
          id="contact-message"
          rows={6}
          placeholder="Describe the issue — include appointment IDs or payment references where relevant."
          className="resize-y"
          aria-invalid={Boolean(errors.message)}
          {...register("message")}
        />
        {fieldError("message")}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MessageSquareText className="size-3.5 text-primary" />
          We never share your details. Medical records stay private.
        </p>

        <Button
          type="submit"
          disabled={submitting}
          className="h-12 rounded-full px-6 text-sm font-bold"
        >
          {submitting ? <Loader2 className="animate-spin" /> : <Send className="size-4" />}
          {submitting ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
