"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bot, Send, ShieldCheck, Stethoscope, User } from "lucide-react";
import type { Doctor } from "@/lib/types";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/* ------------------------------------------------------------------ */
/* Sample data (phase 1 — replies come from a local matcher, no API)   */
/* ------------------------------------------------------------------ */

type SampleDoctor = Doctor & { departmentName: string };

const SPECIALISTS: SampleDoctor[] = [
  {
    id: "dr-ahsanul-karim",
    userId: "usr-ahsanul",
    name: "Dr. Ahsanul Karim",
    departmentId: "cardiology",
    departmentName: "Cardiology",
    clinicIds: ["clinic-national-heart"],
    qualifications: ["MBBS", "FCPS (Medicine)", "MD (Cardiology)"],
    experienceYears: 14,
    consultationFee: 1200,
    bio: "Consultant cardiologist at the National Heart Foundation Hospital, Dhaka.",
    verificationStatus: "APPROVED",
    createdAt: "2025-01-14T09:00:00.000Z",
    rating: 4.9,
    reviewCount: 312,
  },
  {
    id: "dr-imran-hossain",
    userId: "usr-imran",
    name: "Dr. Imran Hossain",
    departmentId: "general-medicine",
    departmentName: "General Medicine",
    clinicIds: ["clinic-islamia-gulshan"],
    qualifications: ["MBBS", "FCPS (Medicine)"],
    experienceYears: 7,
    consultationFee: 500,
    bio: "General medicine consultant in Chattogram — fever workups and chronic disease follow-up.",
    verificationStatus: "APPROVED",
    createdAt: "2025-04-06T09:00:00.000Z",
    rating: 4.6,
    reviewCount: 143,
  },
  {
    id: "dr-sadia-rahman",
    userId: "usr-sadia",
    name: "Dr. Sadia Rahman",
    departmentId: "dermatology",
    departmentName: "Dermatology",
    clinicIds: ["clinic-labaid-gulshan"],
    qualifications: ["MBBS", "DDV (Dermatology, Venereology & Leprosy)"],
    experienceYears: 9,
    consultationFee: 800,
    bio: "Dermatologist at Labaid Specialised Hospital, Gulshan — acne, eczema and allergy rashes.",
    verificationStatus: "APPROVED",
    createdAt: "2025-03-11T09:00:00.000Z",
    rating: 4.7,
    reviewCount: 256,
  },
  {
    id: "dr-nusrat-jahan",
    userId: "usr-nusrat",
    name: "Dr. Nusrat Jahan",
    departmentId: "neurology",
    departmentName: "Neurology",
    clinicIds: ["clinic-square-hospitals"],
    qualifications: ["MBBS", "MD (Neurology)"],
    experienceYears: 11,
    consultationFee: 1000,
    bio: "Neurology consultant at Square Hospitals, Dhaka — migraine, epilepsy and stroke care.",
    verificationStatus: "APPROVED",
    createdAt: "2025-02-03T09:00:00.000Z",
    rating: 4.8,
    reviewCount: 187,
  },
  {
    id: "dr-rafiqul-islam",
    userId: "usr-rafiqul",
    name: "Dr. Rafiqul Islam",
    departmentId: "pediatrics",
    departmentName: "Pediatrics",
    clinicIds: ["clinic-islamia-pediatric"],
    qualifications: ["MBBS", "DCH", "FCPS (Pediatrics)"],
    experienceYears: 18,
    consultationFee: 700,
    bio: "Senior pediatric consultant in Chattogram — newborns, vaccination and childhood asthma.",
    verificationStatus: "APPROVED",
    createdAt: "2025-01-22T09:00:00.000Z",
    rating: 4.9,
    reviewCount: 421,
  },
  {
    id: "dr-mahmudul-hasan",
    userId: "usr-mahmudul",
    name: "Dr. Mahmudul Hasan",
    departmentId: "orthopedics",
    departmentName: "Orthopedics",
    clinicIds: ["clinic-mount-adora"],
    qualifications: ["MBBS", "MS (Orthopedic Surgery)"],
    experienceYears: 13,
    consultationFee: 900,
    bio: "Orthopedic surgeon in Sylhet — fracture care, osteoarthritis and sports injuries.",
    verificationStatus: "APPROVED",
    createdAt: "2025-02-19T09:00:00.000Z",
    rating: 4.8,
    reviewCount: 174,
  },
];

type DepartmentSuggestion = { id: string; name: string; description: string };

const CARDIOLOGY: DepartmentSuggestion = {
  id: "cardiology",
  name: "Cardiology",
  description: "Heart, chest pain, blood pressure and circulation.",
};
const GENERAL_MEDICINE: DepartmentSuggestion = {
  id: "general-medicine",
  name: "General Medicine",
  description: "Fever, infections and everyday health concerns.",
};
const DERMATOLOGY: DepartmentSuggestion = {
  id: "dermatology",
  name: "Dermatology",
  description: "Skin, hair and nail conditions — rashes, acne and allergies.",
};
const NEUROLOGY: DepartmentSuggestion = {
  id: "neurology",
  name: "Neurology",
  description: "Brain, nerves, headaches, stroke and seizures.",
};
const PEDIATRICS: DepartmentSuggestion = {
  id: "pediatrics",
  name: "Pediatrics",
  description: "Infants and children — growth, fever and vaccination.",
};
const ORTHOPEDICS: DepartmentSuggestion = {
  id: "orthopedics",
  name: "Orthopedics",
  description: "Bones, joints, fractures and back pain.",
};
const GYNECOLOGY: DepartmentSuggestion = {
  id: "gynecology",
  name: "Gynecology",
  description: "Women's health, pregnancy and menstrual disorders.",
};
const PSYCHIATRY: DepartmentSuggestion = {
  id: "psychiatry",
  name: "Psychiatry",
  description: "Mental health — anxiety, depression, sleep and stress.",
};

type MatcherRule = {
  keywords: string[];
  department: DepartmentSuggestion;
  reply: string;
};

const RULES: MatcherRule[] = [
  {
    keywords: ["chest pain", "chest tightness", "chest pressure", "palpitation", "heart attack"],
    department: CARDIOLOGY,
    reply:
      "Chest pain can come from the heart — but also from muscles, acidity or anxiety. If it is severe, spreads to your arm, neck or jaw, or comes with sweating and breathlessness, call 999 or go to the nearest emergency department right now. Otherwise a cardiologist should assess you with an ECG and blood tests.",
  },
  {
    keywords: ["fever", "temperature", "cold", "cough", "flu", "sore throat"],
    department: GENERAL_MEDICINE,
    reply:
      "A fever lasting a few days is often viral, but dengue and typhoid are common in Bangladesh — a CBC with platelet count usually rules them out. Rest, fluids and paracetamol help until you are seen (avoid ibuprofen until dengue is ruled out). If the fever passes day 5, or you have bleeding, severe headache or breathlessness, seek care urgently.",
  },
  {
    keywords: ["skin", "rash", "allergy", "itch", "hives", "acne", "eczema"],
    department: DERMATOLOGY,
    reply:
      "For rashes, hives or persistent itching, a dermatologist can identify the trigger — common ones here are fabrics, detergents, foods and new medicines. Avoid scratching and stop any new product until you are seen, and take a photo of the rash when it is at its worst.",
  },
  {
    keywords: ["headache", "migraine", "numbness", "weakness", "seizure", "memory", "stroke"],
    department: NEUROLOGY,
    reply:
      "Headaches are usually not dangerous, but sudden severe headache, or weakness on one side, drooping face or slurred speech, is a stroke warning — call 999 immediately. For recurring migraines or numbness, a neurologist should examine you and may order imaging.",
  },
  {
    keywords: ["child", "baby", "infant", "kid", "son", "daughter", "vaccination"],
    department: PEDIATRICS,
    reply:
      "For children, a pediatrician should review fever, breathing and feeding closely. A baby under 3 months with any fever needs to be seen today. Note the temperature, how long it has lasted, and whether the child is drinking and passing urine normally.",
  },
  {
    keywords: ["bone", "fracture", "joint", "knee", "back pain", "sprain", "shoulder"],
    department: ORTHOPEDICS,
    reply:
      "If the limb looks deformed, cannot bear weight, or the pain followed a fall, get an X-ray and see an orthopedic surgeon — possibly the same day. For back and joint pain that has lasted more than a week, an orthopedic assessment helps rule out disc or ligament problems.",
  },
  {
    keywords: ["pregnant", "pregnancy", "period", "menstrual", "pcos", "fibroid", "women"],
    department: GYNECOLOGY,
    reply:
      "For pregnancy-related questions — bleeding, severe pain, reduced fetal movement — contact an obstetrician immediately rather than waiting. For menstrual disorders, PCOS or fibroids, a gynecologist can assess you with an ultrasound.",
  },
  {
    keywords: ["anxiety", "depression", "stress", "insomnia", "sleep", "panic", "sad"],
    department: PSYCHIATRY,
    reply:
      "Feeling persistently low, anxious or unable to sleep is treatable, and a psychiatrist can help with both counselling and medication. If you ever feel unsafe or have thoughts of self-harm, call the National Mental Health Helpline 16123 immediately.",
  },
];

const FALLBACK_RULE: MatcherRule = {
  keywords: [],
  department: GENERAL_MEDICINE,
  reply:
    "Thanks for sharing that. A general medicine doctor is the right first stop — they will examine you, order basic tests if needed, and refer you to a specialist when necessary. Tell me the symptom, how long you have had it, and your age for a more specific suggestion.",
};

const QUICK_PROMPTS = [
  "I have chest pain",
  "Fever for 3 days",
  "Which doctor for skin allergy?",
];

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  department?: DepartmentSuggestion;
  specialists?: SampleDoctor[];
};

function makeReply(text: string): Omit<ChatMessage, "id" | "role"> {
  const lower = text.toLowerCase();
  const rule = RULES.find((entry) =>
    entry.keywords.some((keyword) => lower.includes(keyword))
  ) ?? FALLBACK_RULE;

  const specialists = SPECIALISTS.filter(
    (doctor) => doctor.departmentId === rule.department.id
  ).slice(0, 2);

  return {
    text: rule.reply,
    department: rule.department,
    ...(specialists.length > 0 ? { specialists } : {}),
  };
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "msg-welcome",
    role: "assistant",
    text: "Assalamu alaikum! I'm the Medora AI health assistant. Tell me what you're feeling in plain language and I'll suggest the right clinical department and show specialists you can book. Remember: I don't diagnose — a qualified doctor confirms any condition.",
  },
  {
    id: "msg-sample-user",
    role: "user",
    text: "I've had a fever for 3 days with body aches and a sore throat.",
  },
  {
    id: "msg-sample-assistant",
    role: "assistant",
    text: "A fever for three days with body aches is most often a viral infection, but dengue and typhoid should be ruled out in Bangladesh — a CBC with platelet count is a good first step. Rest, fluids and paracetamol until you're seen. Based on your symptoms, here's where to start:",
    department: GENERAL_MEDICINE,
    specialists: SPECIALISTS.filter(
      (doctor) => doctor.departmentId === "general-medicine"
    ),
  },
];

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function AssistantChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [messages, pending]);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || pending) return;

    setInput("");
    setPending(true);
    setMessages((current) => [
      ...current,
      { id: `msg-user-${Date.now()}`, role: "user", text: trimmed },
    ]);

    // Phase 1: local sample matcher only — no network request is made.
    window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        { id: `msg-assistant-${Date.now()}`, role: "assistant", ...makeReply(trimmed) },
      ]);
      setPending(false);
    }, 750);
  }

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      {/* Panel header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Bot className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-foreground">Medora Assistant</p>
            <p className="text-xs text-muted-foreground">
              Symptom guidance · replies are generated locally in this preview
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-400">
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          Not a diagnosis
        </span>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="max-h-[540px] min-h-[320px] space-y-5 overflow-y-auto p-5"
      >
        {messages.map((message) => {
          if (message.role === "user") {
            return (
              <div key={message.id} className="flex justify-end">
                <div className="flex max-w-[85%] items-start gap-2.5 rounded-2xl rounded-br-md bg-primary px-4 py-3">
                  <p className="text-sm leading-6 text-primary-foreground">
                    {message.text}
                  </p>
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-foreground/20">
                    <User className="size-3.5 text-primary-foreground" aria-hidden="true" />
                  </span>
                </div>
              </div>
            );
          }

          return (
            <div key={message.id} className="flex justify-start">
              <div className="w-full max-w-[94%] rounded-2xl rounded-bl-md border border-border bg-muted/50 px-4 py-3 dark:bg-muted/30">
                <div className="flex items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Bot className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Medora Assistant
                  </span>
                </div>

                <p className="mt-2 text-sm leading-6 text-foreground">
                  {message.text}
                </p>

                {message.department ? (
                  <div className="mt-3 rounded-xl border border-primary/25 bg-primary/5 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Suggested department
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 text-sm font-bold text-primary">
                      <Stethoscope className="size-4" aria-hidden="true" />
                      {message.department.name}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {message.department.description}
                    </p>
                  </div>
                ) : null}

                {message.specialists && message.specialists.length > 0 ? (
                  <div className="mt-4">
                    <p className="mb-3 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Matched specialists
                      <Link
                        href="/doctors"
                        className="inline-flex items-center gap-1 text-primary normal-case transition hover:underline"
                      >
                        Browse all
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {message.specialists.map((doctor) => (
                        <DoctorCard
                          key={doctor.id}
                          doctor={doctor}
                          departmentName={doctor.departmentName}
                          rating={{
                            average: doctor.rating ?? 0,
                            count: doctor.reviewCount ?? 0,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ) : null}

                <p className="mt-3 flex items-center gap-1.5 border-t border-border pt-3 text-[11px] font-semibold text-muted-foreground">
                  <ShieldCheck className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                  Guidance only — not a diagnosis or prescription.
                </p>
              </div>
            </div>
          );
        })}

        {pending ? (
          <div className="flex justify-start">
            <div
              className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-border bg-muted/50 px-4 py-4 dark:bg-muted/30"
              role="status"
              aria-label="Assistant is typing"
            >
              <span className="size-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
              <span className="size-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
              <span className="size-2 animate-bounce rounded-full bg-primary" />
            </div>
          </div>
        ) : null}
      </div>

      {/* Quick prompts */}
      <div className="flex flex-wrap gap-2 border-t border-border px-5 pt-4">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => send(prompt)}
            disabled={pending}
            className="rounded-full border border-border bg-muted px-3.5 py-1.5 text-xs font-bold text-muted-foreground transition duration-300 hover:border-primary/40 hover:text-primary disabled:pointer-events-none disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(input);
        }}
        className="flex flex-wrap items-center gap-3 p-5"
      >
        <label htmlFor="assistant-input" className="sr-only">
          Describe your symptoms
        </label>
        <Input
          id="assistant-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Describe your symptoms, e.g. headache for 2 days…"
          className="h-11 flex-1"
          autoComplete="off"
        />
        <Button
          type="submit"
          disabled={pending || !input.trim()}
          className="h-11 rounded-full px-5 text-sm font-bold"
        >
          <Send className="size-4" />
          Send
        </Button>
      </form>

      <p className="border-t border-border px-5 py-4 text-[11px] leading-5 text-muted-foreground">
        In an emergency call 999 (ambulance) or visit the nearest emergency
        department. This assistant does not diagnose, prescribe or replace a
        doctor.
      </p>
    </div>
  );
}
