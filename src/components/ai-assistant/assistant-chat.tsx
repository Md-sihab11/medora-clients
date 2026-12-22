"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bot, Send, ShieldCheck, Stethoscope, User } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type TriageResult = {
  suggestedDepartments: string[];
  urgency: "EMERGENCY" | "ROUTINE_REVIEW";
  guidance: string;
  source: "GEMINI_AI" | "RULE_BASED_FALLBACK";
};
type MatchedDoctor = {
  id: string;
  userId: string;
  name?: string;
  department?: string;
  qualifications: string[];
  experienceYears: number;
  consultationFee: number;
  rating: number;
  reviewCount: number;
  clinics: { id: string; name: string; city: string; address: string }[];
  nextAvailableSlot: { id: string; startAt: string; endAt: string; clinicId: string } | null;
  matchScore: number;
};
type AssistantMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  triage?: TriageResult;
  doctors?: MatchedDoctor[];
};

const QUICK_PROMPTS = [
  "I have had a fever for three days",
  "I get recurring headaches",
  "I need help with a skin allergy",
];

function initials(name: string) {
  return name.split(" ").filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}
function formatFee(value: number) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(value);
}
function formatDate(value: string) {
  return new Date(value).toLocaleString("en-BD", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function AssistantChat() {
  const { user, isLoading: authLoading } = useAuth();
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Welcome to Medora's health navigation assistant. Describe your symptoms and the backend AI service will suggest a department and look for available approved doctors. This is guidance only, not a diagnosis.",
    },
  ]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [messages, pending]);

  async function send(rawText: string) {
    const symptoms = rawText.trim();
    if (authLoading || !user || user.role !== "PATIENT") {
      toast.error("Sign in with a Patient account to use the AI assistant.");
      return;
    }
    if (symptoms.length < 10 || pending) {
      if (symptoms.length > 0 && symptoms.length < 10) toast.error("Please describe the symptoms in at least 10 characters.");
      return;
    }

    setInput("");
    setPending(true);
    setMessages((current) => [...current, { id: `user-${Date.now()}`, role: "user", text: symptoms }]);

    try {
      const triage = await api.post<TriageResult>("/api/ai/triage", { symptoms });
      let doctors: MatchedDoctor[] = [];
      if (triage.suggestedDepartments.length > 0) {
        doctors = await api.post<MatchedDoctor[]>("/api/ai/match-doctors", {
          departmentNames: triage.suggestedDepartments,
          limit: 6,
        });
      }

      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: triage.guidance,
          triage,
          doctors,
        },
      ]);
    } catch (error) {
      const message = error instanceof ApiError
        ? error.message
        : "The Medora AI service could not be reached. Please try again.";
      toast.error(message);
      setMessages((current) => [
        ...current,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          text: message,
        },
      ]);
    } finally {
      setPending(false);
    }
  }

  if (authLoading) {
    return <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">Checking your Medora account…</div>;
  }

  if (!user || user.role !== "PATIENT") {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <Bot className="mx-auto size-9 text-primary" />
        <h2 className="mt-3 font-bold text-foreground">Patient sign-in required</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">The AI triage and doctor-matching endpoints are available to signed-in Patient accounts.</p>
        <Link href="/login?next=%2Fai-assistant" className="mt-4 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">Sign in</Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Bot className="size-5" /></span>
          <div>
            <p className="text-sm font-bold text-foreground">Medora AI Assistant</p>
            <p className="text-xs text-muted-foreground">Live backend triage and doctor matching</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-400"><ShieldCheck className="size-3.5" /> Not a diagnosis</span>
      </div>

      <div ref={scrollRef} className="max-h-[600px] min-h-[320px] space-y-5 overflow-y-auto p-5">
        {messages.map((message) => message.role === "user" ? (
          <div key={message.id} className="flex justify-end">
            <div className="flex max-w-[85%] items-start gap-2.5 rounded-2xl rounded-br-md bg-primary px-4 py-3">
              <p className="text-sm leading-6 text-primary-foreground">{message.text}</p>
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-foreground/20"><User className="size-3.5 text-primary-foreground" /></span>
            </div>
          </div>
        ) : (
          <div key={message.id} className="flex justify-start">
            <div className="w-full max-w-[96%] rounded-2xl rounded-bl-md border border-border bg-muted/50 px-4 py-3 dark:bg-muted/30">
              <div className="flex items-center gap-2"><span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary"><Bot className="size-3.5" /></span><span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Medora Assistant</span></div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground">{message.text}</p>

              {message.triage ? (
                <div className="mt-3 rounded-xl border border-primary/25 bg-primary/5 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Backend triage result</p>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${message.triage.urgency === "EMERGENCY" ? "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" : "bg-primary/10 text-primary"}`}>{message.triage.urgency.replace("_", " ")}</span>
                  </div>
                  <p className="mt-2 flex items-center gap-2 text-sm font-bold text-primary"><Stethoscope className="size-4" /> {message.triage.suggestedDepartments.join(", ")}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">Source: {message.triage.source === "GEMINI_AI" ? "Gemini AI" : "Backend rule-based fallback"}</p>
                </div>
              ) : null}

              {message.triage && message.doctors ? (
                <div className="mt-4">
                  <p className="mb-3 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Matching approved doctors
                    <Link href="/doctors" className="inline-flex items-center gap-1 text-primary normal-case hover:underline">Browse all <ArrowUpRight className="size-3.5" /></Link>
                  </p>
                  {message.doctors.length === 0 ? <p className="rounded-xl border border-dashed border-border p-4 text-xs text-muted-foreground">No approved doctors matched these departments right now. Browse the full doctor directory for other available specialists.</p> : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {message.doctors.map((doctor) => (
                        <article key={doctor.id} className="rounded-xl border border-border bg-card p-4">
                          <div className="flex items-start gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">{initials(doctor.name ?? "Doctor")}</span>
                            <div className="min-w-0 flex-1">
                              <h3 className="truncate text-sm font-bold text-foreground">{doctor.name ?? "Doctor name unavailable"}</h3>
                              <p className="mt-0.5 text-xs text-primary">{doctor.department ?? "Specialist"}</p>
                            </div>
                            <span className="text-xs font-extrabold text-primary">{formatFee(doctor.consultationFee)}</span>
                          </div>
                          <p className="mt-3 line-clamp-2 text-xs text-muted-foreground">{doctor.qualifications.join(" · ")}</p>
                          <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                            <span>{doctor.experienceYears} years experience</span>
                            <span>·</span>
                            <span>{doctor.rating > 0 ? `${doctor.rating.toFixed(1)} / 5 (${doctor.reviewCount})` : "No reviews yet"}</span>
                          </div>
                          {doctor.clinics.length > 0 ? <p className="mt-2 truncate text-[11px] text-muted-foreground">{doctor.clinics.map((clinic) => `${clinic.name}, ${clinic.city}`).join(" · ")}</p> : null}
                          {doctor.nextAvailableSlot ? <p className="mt-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">Next available: {formatDate(doctor.nextAvailableSlot.startAt)}</p> : <p className="mt-2 text-[11px] text-muted-foreground">No future slot returned</p>}
                          <Link href={`/doctors/${doctor.id}`} className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-lg bg-primary px-3 text-xs font-bold text-primary-foreground hover:bg-primary/90">View doctor profile</Link>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
              <p className="mt-3 flex items-center gap-1.5 border-t border-border pt-3 text-[11px] font-semibold text-muted-foreground"><ShieldCheck className="size-3.5 shrink-0 text-primary" /> Guidance only. Not a diagnosis or prescription.</p>
            </div>
          </div>
        ))}
        {pending ? <div className="flex justify-start"><div className="flex items-center gap-1.5 rounded-2xl border border-border bg-muted/50 px-4 py-4" role="status" aria-label="Assistant is checking the backend"><span className="size-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" /><span className="size-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" /><span className="size-2 animate-bounce rounded-full bg-primary" /></div></div> : null}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border px-5 pt-4">
        {QUICK_PROMPTS.map((prompt) => <button key={prompt} type="button" onClick={() => send(prompt)} disabled={pending} className="rounded-full border border-border bg-muted px-3.5 py-1.5 text-xs font-bold text-muted-foreground transition hover:border-primary/40 hover:text-primary disabled:pointer-events-none disabled:opacity-50">{prompt}</button>)}
      </div>

      <form onSubmit={(event) => { event.preventDefault(); void send(input); }} className="flex flex-wrap items-center gap-3 p-5">
        <label htmlFor="assistant-input" className="sr-only">Describe your symptoms</label>
        <Input id="assistant-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Describe your symptoms in at least 10 characters…" className="h-11 flex-1" autoComplete="off" />
        <Button type="submit" disabled={pending || input.trim().length < 10} className="h-11 rounded-full px-5 text-sm font-bold"><Send className="size-4" /> Send</Button>
      </form>
      <p className="border-t border-border px-5 py-4 text-[11px] leading-5 text-muted-foreground">In an emergency call 999 or visit the nearest emergency department. Sign in with a Patient account to use this assistant. The service does not diagnose or prescribe.</p>
    </div>
  );
}
