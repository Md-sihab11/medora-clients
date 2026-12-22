"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  Building2,
  MapPin,
  Send,
  ShieldCheck,
  Stethoscope,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SafeMediaImage } from "@/components/shared/safe-media-image";
import type { Clinic, Department, Doctor } from "@/lib/types";

type TriageResult = {
  suggestedDepartments: string[];
  urgency: "EMERGENCY" | "ROUTINE_REVIEW";
  guidance: string;
  source: "GEMINI_AI" | "RULE_BASED_FALLBACK";
};

type DoctorMatch = {
  id: string;
  userId?: string;
  name: string;
  avatarUrl?: string | null;
  department?: string;
  qualifications: string[];
  experienceYears: number;
  consultationFee: number;
  rating?: number;
  reviewCount?: number;
  clinics: { id: string; name: string; city: string; address: string }[];
  nextAvailableSlot?: { id: string; startAt: string; endAt: string; clinicId: string } | null;
  matchScore?: number;
};

type AssistantMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  triage?: TriageResult;
  doctors?: DoctorMatch[];
  clinics?: Clinic[];
  department?: Department | null;
  resultLabel?: string;
};

type AssistantChatResult = {
  reply: string;
  source: "GEMINI_AI" | "RULE_BASED_FALLBACK" | "RULE_BASED_SAFETY";
};

const QUICK_PROMPTS = [
  "Find me a cardiologist in Dhaka",
  "I need a skin specialist",
  "Show clinics in Dhaka",
  "I have had a fever for three days",
  "How can I book an appointment?",
  "What should I do if I have a headache?",
];

const DEPARTMENT_ALIASES: { terms: string[]; matches: RegExp }[] = [
  { terms: ["cardiologist", "cardiology", "heart", "cardiac"], matches: /cardio|heart/i },
  { terms: ["dermatologist", "dermatology", "skin", "allergy"], matches: /dermat|skin/i },
  { terms: ["neurologist", "neurology", "brain", "nerve"], matches: /neuro|brain/i },
  { terms: ["orthopedic", "orthopaedic", "bone", "joint"], matches: /ortho|bone|joint/i },
  { terms: ["gynecologist", "gynaecologist", "gynecology", "pregnancy", "women"], matches: /gynae|obstet|women/i },
  { terms: ["pediatrician", "paediatrician", "pediatrics", "children", "child"], matches: /pediatr|child/i },
  { terms: ["eye specialist", "ophthalmologist", "eye"], matches: /ophthalm|eye/i },
  { terms: ["dentist", "dental", "tooth", "teeth"], matches: /dental|dent/i },
  { terms: ["general physician", "general medicine", "family doctor"], matches: /general|medicine/i },
  { terms: ["psychiatrist", "psychiatry", "mental health"], matches: /psychiatr|mental/i },
  { terms: ["urologist", "urology"], matches: /urolog/i },
  { terms: ["ent", "ear nose throat"], matches: /\bent\b|otolaryng/i },
  { terms: ["endocrinologist", "endocrinology", "diabetes", "thyroid"], matches: /endocrin|diabetes|thyroid/i },
  { terms: ["gastroenterologist", "gastroenterology", "stomach", "digestion"], matches: /gastro|digest/i },
  { terms: ["pulmonologist", "pulmonology", "lung specialist"], matches: /pulmon|respiratory/i },
  { terms: ["cardio doctor", "heart doctor"], matches: /cardio|heart/i },
  { terms: ["skin doctor"], matches: /dermat|skin/i },
  { terms: ["matha", "brain doctor"], matches: /neuro|brain/i },
];

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
}

function findDepartment(text: string, departments: Department[]) {
  const query = normalize(text);
  return departments.find((department) => {
    const name = normalize(department.name);
    const slug = normalize(department.slug);
    if (name && query.includes(name)) return true;
    if (slug && query.includes(slug.replace(/-/g, " "))) return true;
    const alias = DEPARTMENT_ALIASES.find((item) =>
      item.terms.some((term) =>
        term.includes(" ")
          ? query.includes(term)
          : new RegExp("\\b" + term + "\\b", "i").test(query)
      ) && item.matches.test(department.name + " " + department.slug)
    );
    return Boolean(alias);
  }) ?? null;
}

function findCity(text: string, clinics: Clinic[]) {
  const query = normalize(text);
  const cities = Array.from(new Set(clinics.map((clinic) => clinic.city).filter(Boolean)));
  return cities.sort((a, b) => b.length - a.length).find((city) => query.includes(normalize(city))) ?? "";
}

function findMaxFee(text: string) {
  const match = text.match(/(?:under|below|less than|up to|within|budget(?: of)?|maximum|max(?:imum)? fee|৳|bdt|tk)\s*([0-9][0-9,]*)/i);
  if (!match?.[1]) return undefined;
  const amount = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(amount) && amount > 0 ? amount : undefined;
}

function initials(name: string) {
  return name.split(" ").filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}

function formatFee(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatSlot(value: string) {
  return new Date(value).toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
}

function getApiMessage(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : "The Medora service could not be reached. Please try again.";
}

export function AssistantChat() {
  const { user, isLoading: authLoading } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [catalogueClinics, setCatalogueClinics] = useState<Clinic[]>([]);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello! I'm Medora's healthcare assistant. Tell me what you need: a doctor, a specialist, a clinic, or help finding the right department. You can also describe your symptoms.",
    },
  ]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get<Department[]>("/api/departments"),
      api.get<Clinic[]>("/api/clinics"),
    ])
      .then(([departmentData, clinicData]) => {
        if (!active) return;
        setDepartments(departmentData.filter((item) => item.isActive));
        setCatalogueClinics(clinicData.filter((item) => item.isActive));
      })
      .catch(() => {
        if (active) toast.error("Could not load Medora's live doctor and clinic directory.");
      })
      .finally(() => {
        if (active) setCatalogueLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [messages, pending]);

  function appendAssistant(message: Omit<AssistantMessage, "id" | "role">) {
    setMessages((current) => [
      ...current,
      { id: "assistant-" + Date.now() + "-" + Math.random().toString(36).slice(2), role: "assistant", ...message },
    ]);
  }

  function clinicsForDoctors(doctors: DoctorMatch[], city: string) {
    const matchingIds = new Set(doctors.flatMap((doctor) => doctor.clinics.map((clinic) => clinic.id)));
    return catalogueClinics.filter((clinic) => {
      const belongsToDoctor = matchingIds.has(clinic.id);
      const inCity = !city || normalize(clinic.city) === normalize(city);
      return belongsToDoctor && inCity;
    }).slice(0, 6);
  }

  async function searchDoctorsByDepartment(
    departmentNames: string[],
    city: string,
    maxFee?: number
  ) {
    return api.post<DoctorMatch[]>("/api/ai/match-doctors", {
      departmentNames,
      ...(city ? { city } : {}),
      ...(maxFee ? { maxFee } : {}),
      limit: 6,
    });
  }

  async function searchDirectoryDoctors(city: string, maxFee?: number, nameQuery?: string) {
    const params = new URLSearchParams({ page: "1", limit: "6" });
    if (city) params.set("city", city);
    if (maxFee) params.set("maxFee", String(maxFee));
    if (nameQuery) params.set("q", nameQuery);
    const doctors = await api.get<Doctor[]>("/api/doctors?" + params.toString());

    return doctors.map((doctor) => {
      const department = departments.find((item) => item.id === doctor.departmentId);
      const clinics = catalogueClinics
        .filter((clinic) => doctor.clinicIds.includes(clinic.id))
        .map((clinic) => ({
          id: clinic.id,
          name: clinic.name,
          city: clinic.city,
          address: clinic.address,
        }));
      return {
        id: doctor.id,
        name: doctor.name,
        avatarUrl: doctor.avatarUrl ?? null,
        department: department?.name ?? "Specialist",
        qualifications: doctor.qualifications,
        experienceYears: doctor.experienceYears,
        consultationFee: doctor.consultationFee,
        rating: doctor.rating,
        reviewCount: doctor.reviewCount,
        clinics,
      } satisfies DoctorMatch;
    });
  }

  function searchClinics(text: string, city: string, matchedDoctors: DoctorMatch[]) {
    const requestedClinic = text.toLowerCase().includes("clinic") ||
      text.toLowerCase().includes("hospital") ||
      text.toLowerCase().includes("diagnostic");
    const linkedClinicIds = new Set(matchedDoctors.flatMap((doctor) => doctor.clinics.map((clinic) => clinic.id)));
    const queryTerms = normalize(text)
      .split(" ")
      .filter((term) => term.length > 3 && !["find", "show", "need", "with", "from", "near", "clinic", "clinics", "hospital", "hospitals", "diagnostic"].includes(term));
    const nameMatches = queryTerms.length > 0
      ? catalogueClinics.filter((clinic) =>
          queryTerms.some((term) => normalize(clinic.name + " " + clinic.address).includes(term))
        )
      : [];
    const candidates = nameMatches.length > 0 ? nameMatches : catalogueClinics;

    const results = candidates.filter((clinic) => {
      const cityMatch = !city || normalize(clinic.city) === normalize(city);
      const linkedMatch = linkedClinicIds.size === 0 || linkedClinicIds.has(clinic.id);
      return cityMatch && (!requestedClinic || linkedMatch);
    });
    return results.slice(0, 6);
  }

  async function send(rawText: string) {
    const query = rawText.trim();
    if (authLoading || !user || user.role !== "PATIENT") {
      toast.error("Sign in with a Patient account to use the AI assistant.");
      return;
    }
    if (query.length < 3 || pending) {
      if (query.length > 0 && query.length < 3) toast.error("Please enter a little more detail.");
      return;
    }

    setInput("");
    setPending(true);
    setMessages((current) => [...current, { id: "user-" + Date.now(), role: "user", text: query }]);

    try {
      if (catalogueLoading) {
        appendAssistant({ text: "I'm still loading the live Medora directory. Please send that request again in a moment." });
        return;
      }

      const city = findCity(query, catalogueClinics);
      const maxFee = findMaxFee(query);
      const wantsClinic = /\b(clinic|clinics|hospital|hospitals|diagnostic)\b/i.test(query);
      const wantsDoctor = /\b(doctor|doctors|specialist|specialists|physician|cardiologist|dermatologist|neurologist)\b/i.test(query);
      const hasSymptom = /\b(suffering|symptom|pain|fever|temperature|cough|cold|rash|dizzy|dizziness|headache|migraine|vomit|vomiting|nausea|diarrhea|diarrhoea|bleeding|swelling|breathing|chest pain|sore throat|shortness of breath|stomach ache|back pain|itch|itching|weakness|fatigue|burning)\b|buk betha|buk dhorfor|shash kosto|matha betha|matha ghura|pet betha|jor|jhor|kashi|sordi|bomi|chulkani|durbol|জ্বর|কাশি|সর্দি|মাথা ব্যথা|পেট ব্যথা|শ্বাসকষ্ট|বুকে ব্যথা|বমি|চুলকানি|দুর্বলতা|জ্বালা/i.test(query);
      const department = findDepartment(query, departments);
      const asksKnowledgeQuestion = /\b(what is|what are|why|how|tell me about|explain|meaning of|difference between|when should|can i|should i|is it|question about)\b|\b(ki|keno|kivabe|mane|bojhao)\b|কি|কেন|কিভাবে|মানে|ব্যাখ্যা/i.test(query);
      const explicitlyWantsResults = /\b(find|search|show|list|browse|looking for|recommend|book me|need a doctor|need a specialist)\b|খুঁজে দাও|দেখাও|ডাক্তার চাই|বিশেষজ্ঞ চাই/i.test(query);

      if (hasSymptom && query.length >= 10) {
        const triage = await api.post<TriageResult>("/api/ai/triage", { symptoms: query });
        const suggested = triage.suggestedDepartments
          .map((name) => departments.find((item) => normalize(item.name) === normalize(name)))
          .filter((item): item is Department => Boolean(item));
        const doctors = triage.urgency === "EMERGENCY" || suggested.length === 0
          ? []
          : await searchDoctorsByDepartment(suggested.map((item) => item.name), city, maxFee);
        const clinics = triage.urgency === "EMERGENCY" ? [] : clinicsForDoctors(doctors, city);
        appendAssistant({
          text: triage.guidance + (triage.urgency === "EMERGENCY" ? " Please seek urgent medical care now. Do not wait for an online appointment." : " I also checked Medora's directory for relevant specialists."),
          triage,
          doctors: triage.urgency === "EMERGENCY" ? undefined : doctors,
          clinics: triage.urgency === "EMERGENCY" ? undefined : clinics,
          department: suggested[0] ?? null,
          resultLabel: "Specialists matched to your symptoms",
        });
        return;
      }

      if (asksKnowledgeQuestion && !explicitlyWantsResults) {
        const conversation = [
          ...messages.map((item) => ({
            role: item.role,
            content: item.text.slice(0, 1800),
          })),
          { role: "user" as const, content: query.slice(0, 1800) },
        ].slice(-10);

        const answer = await api.post<AssistantChatResult>("/api/ai/chat", {
          messages: conversation,
        });
        appendAssistant({ text: answer.reply });
        return;
      }

      if (department) {
        const doctors = await searchDoctorsByDepartment([department.name], city, maxFee);
        const clinics = searchClinics(query, city, doctors);
        appendAssistant({
          text: "I searched Medora's live database for " + department.name + " specialists" +
            (city ? " in " + city : "") +
            (maxFee ? " with a consultation fee up to " + formatFee(maxFee) : "") + ". Here are the matching records.",
          doctors,
          clinics: wantsClinic ? clinics : clinicsForDoctors(doctors, city),
          department,
          resultLabel: "Matching " + department.name + " specialists",
        });
        return;
      }

      if (wantsClinic) {
        const clinics = searchClinics(query, city, []);
        appendAssistant({
          text: clinics.length > 0
            ? "I found these active clinics in Medora's database" + (city ? " in " + city : "") + "."
            : "I couldn't find an active clinic matching that location in Medora's database. Try another city or browse all clinics.",
          clinics,
          resultLabel: "Matching clinics",
        });
        return;
      }

      if (wantsDoctor || /\b(dr\.?|doctor name)\b/i.test(query)) {
        const doctorName = query.match(/\bdr\.?\s+(.+?)(?=\s+(?:in|near|under|below|less|up to)\b|$)/i)?.[1]?.trim();
        const doctors = await searchDirectoryDoctors(city, maxFee, doctorName);
        const clinics = clinicsForDoctors(doctors, city);
        appendAssistant({
          text: doctors.length > 0
            ? "I found these approved doctors in Medora's database" + (city ? " in " + city : "") + "."
            : "I couldn't find a matching approved doctor. Try a specialty, another city, or a different fee range.",
          doctors,
          clinics,
          resultLabel: "Doctors from Medora's directory",
        });
        return;
      }

      const conversation = [
        ...messages.map((item) => ({
          role: item.role,
          content: item.text.slice(0, 1800),
        })),
        { role: "user" as const, content: query.slice(0, 1800) },
      ].slice(-10);

      const answer = await api.post<AssistantChatResult>("/api/ai/chat", {
        messages: conversation,
      });
      appendAssistant({ text: answer.reply });
    } catch (error) {
      const message = getApiMessage(error);
      toast.error(message);
      appendAssistant({ text: message });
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
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Sign in with a Patient account to use Medora's AI matching service.</p>
        <Link href="/login?next=%2Fai-assistant" className="mt-4 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">Sign in</Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Bot className="size-5" /></span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground">Medora AI Assistant</p>
            <p className="text-xs text-muted-foreground">Ask questions or find doctors, specialists and clinics from Medora's live database</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-400"><ShieldCheck className="size-3.5" /> Guidance, not diagnosis</span>
      </div>

      <div ref={scrollRef} className="max-h-[680px] min-h-[360px] space-y-5 overflow-y-auto p-3 sm:p-5">
        {messages.map((message) => message.role === "user" ? (
          <div key={message.id} className="flex justify-end">
            <div className="flex max-w-[88%] items-start gap-2 rounded-2xl rounded-br-md bg-primary px-3.5 py-3 sm:max-w-[82%] sm:px-4">
              <p className="text-sm leading-6 text-primary-foreground">{message.text}</p>
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-foreground/20"><User className="size-3.5 text-primary-foreground" /></span>
            </div>
          </div>
        ) : (
          <div key={message.id} className="flex justify-start">
            <div className="w-full max-w-full rounded-2xl rounded-bl-md border border-border bg-muted/50 px-3.5 py-3 sm:px-4">
              <div className="flex items-center gap-2"><span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary"><Bot className="size-3.5" /></span><span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Medora Assistant</span></div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground">{message.text}</p>

              {message.triage ? (
                <div className="mt-3 rounded-xl border border-primary/25 bg-primary/5 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">AI assessment</p>
                    <span className={"rounded-full px-2.5 py-1 text-[10px] font-bold " + (message.triage.urgency === "EMERGENCY" ? "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" : "bg-primary/10 text-primary")}>{message.triage.urgency.replace("_", " ")}</span>
                  </div>
                  <p className="mt-2 flex items-center gap-2 text-sm font-bold text-primary"><Stethoscope className="size-4" /> {message.triage.suggestedDepartments.join(", ")}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">Source: {message.triage.source === "GEMINI_AI" ? "Gemini AI" : "Backend rule-based fallback"}</p>
                </div>
              ) : null}

              {message.department ? (
                <Link href={"/doctors?departmentId=" + message.department.id} className="mt-3 inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/15">
                  {message.department.name} <ArrowUpRight className="size-3.5" />
                </Link>
              ) : null}

              {message.doctors && message.doctors.length > 0 ? (
                <section className="mt-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-foreground">{message.resultLabel ?? "Matching doctors"}</p>
                    <Link href="/doctors" className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">Browse all <ArrowUpRight className="size-3.5" /></Link>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {message.doctors.map((doctor) => (
                      <Link key={doctor.id} href={"/doctors/" + doctor.id} className="group overflow-hidden rounded-xl border border-border bg-card p-3 transition hover:border-primary/40 hover:shadow-md">
                        <div className="flex items-start gap-3">
                          <div className="relative size-[68px] shrink-0 overflow-hidden rounded-lg bg-primary/10">
                            <SafeMediaImage
                              src={doctor.avatarUrl}
                              alt={doctor.name}
                              sizes="68px"
                              className="object-contain p-1"
                              fallback={<span className="flex h-full items-center justify-center text-sm font-extrabold text-primary">{initials(doctor.name)}</span>}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-sm font-bold text-foreground group-hover:text-primary">{doctor.name}</h3>
                            <p className="mt-0.5 text-xs font-semibold text-primary">{doctor.department ?? "Medical specialist"}</p>
                            <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-muted-foreground">{doctor.qualifications.join(" · ") || "Qualifications not provided"}</p>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                          <span className="text-xs font-extrabold text-primary">{formatFee(doctor.consultationFee)}</span>
                          <span className="text-[11px] text-muted-foreground">{doctor.experienceYears} years experience</span>
                        </div>
                        {(doctor.rating ?? 0) > 0 ? <p className="mt-2 text-[11px] text-muted-foreground">{doctor.rating?.toFixed(1)} / 5 · {doctor.reviewCount ?? 0} reviews</p> : null}
                        {doctor.nextAvailableSlot ? <p className="mt-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">Next available: {formatSlot(doctor.nextAvailableSlot.startAt)}</p> : null}
                        <p className="mt-2 flex items-center gap-1 text-[11px] font-bold text-primary">View doctor details <ArrowUpRight className="size-3.5" /></p>
                      </Link>
                    ))}
                  </div>
                </section>
              ) : null}

              {message.doctors && message.doctors.length === 0 ? (
                <p className="mt-3 rounded-xl border border-dashed border-border p-3 text-xs text-muted-foreground">No approved doctors matched this request in the current database. Try another specialty, city or fee range.</p>
              ) : null}

              {message.clinics && message.clinics.length > 0 ? (
                <section className="mt-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-foreground">Matching clinics</p>
                    <Link href="/clinics" className="text-xs font-bold text-primary hover:underline">Browse all</Link>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {message.clinics.map((clinic) => (
                      <Link key={clinic.id} href={"/clinics/" + clinic.id} className="group flex min-w-0 gap-3 rounded-xl border border-border bg-card p-3 transition hover:border-primary/40 hover:shadow-md">
                        <div className="relative size-[68px] shrink-0 overflow-hidden rounded-lg bg-primary/10">
                          <SafeMediaImage
                            src={clinic.logoUrl || clinic.coverImageUrl}
                            alt={clinic.name}
                            sizes="68px"
                            className="object-contain p-1"
                            fallback={<span className="flex h-full items-center justify-center text-primary"><Building2 className="size-7" /></span>}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-2 text-sm font-bold text-foreground group-hover:text-primary">{clinic.name}</h3>
                          <p className="mt-1 flex items-start gap-1 text-[11px] leading-4 text-muted-foreground"><MapPin className="mt-0.5 size-3 shrink-0 text-primary" />{clinic.city || clinic.address}</p>
                          <p className="mt-2 text-[11px] font-bold text-primary">View clinic details <ArrowUpRight className="inline size-3.5" /></p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              ) : null}

              {message.clinics && message.clinics.length === 0 && message.resultLabel?.toLowerCase().includes("clinic") ? (
                <p className="mt-3 rounded-xl border border-dashed border-border p-3 text-xs text-muted-foreground">No matching active clinics were found in the current database.</p>
              ) : null}

              <p className="mt-3 flex items-center gap-1.5 border-t border-border pt-3 text-[11px] font-semibold text-muted-foreground"><ShieldCheck className="size-3.5 shrink-0 text-primary" /> Medora shows database records only. AI guidance is not a diagnosis.</p>
            </div>
          </div>
        ))}
        {pending ? <div className="flex justify-start"><div className="flex items-center gap-1.5 rounded-2xl border border-border bg-muted/50 px-4 py-4" role="status" aria-label="Assistant is searching Medora"><span className="size-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" /><span className="size-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" /><span className="size-2 animate-bounce rounded-full bg-primary" /></div></div> : null}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border px-3 pt-4 sm:px-5">
        {QUICK_PROMPTS.map((prompt) => <button key={prompt} type="button" onClick={() => send(prompt)} disabled={pending || catalogueLoading} className="rounded-full border border-border bg-muted px-3 py-1.5 text-left text-[11px] font-bold text-muted-foreground transition hover:border-primary/40 hover:text-primary disabled:pointer-events-none disabled:opacity-50">{prompt}</button>)}
      </div>

      <form onSubmit={(event) => { event.preventDefault(); void send(input); }} className="flex items-center gap-2 p-3 sm:gap-3 sm:p-5">
        <label htmlFor="assistant-input" className="sr-only">Ask Medora to find a doctor or clinic</label>
        <Input id="assistant-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask anything or find a doctor / clinic..." aria-label="Ask Medora a question" className="h-11 min-w-0 flex-1" autoComplete="off" />
        <Button type="submit" disabled={pending || catalogueLoading || input.trim().length < 3} className="h-11 shrink-0 rounded-full px-4 text-sm font-bold sm:px-5"><Send className="size-4" /><span className="hidden sm:inline">Send</span></Button>
      </form>
      <p className="border-t border-border px-3 py-3 text-[11px] leading-5 text-muted-foreground sm:px-5">In an emergency call 999 or visit the nearest emergency department. Sign in with a Patient account to use AI symptom guidance and matching. Medora does not diagnose or prescribe.</p>
    </div>
  );
}
