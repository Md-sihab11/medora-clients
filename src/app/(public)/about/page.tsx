import type { Metadata } from "next";
import { serverGet } from "@/lib/server-api";
import type { Doctor, Department, Clinic } from "@/lib/types";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Eye,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Target,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Medora's healthcare platform, published specialist directory and clinical workflow.",
};

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Credential verification first",
    description:
      "No specialist is listed before a human administrator reviews their license number, qualifications and practising history.",
  },
  {
    icon: BadgeCheck,
    title: "Slots that actually exist",
    description:
      "Availability is authored by the doctor and locked during booking, so a confirmed appointment never turns into a queue ticket.",
  },
  {
    icon: HeartHandshake,
    title: "Transparent pricing",
    description:
      "Consultation fees are shown before booking and calculated again on the server at checkout — no surprise charges.",
  },
  {
    icon: Sparkles,
    title: "Responsible AI",
    description:
      "Our health assistant suggests departments and urgency levels, never diagnoses, and always says so explicitly.",
  },
];

const STANDARDS = [
  "License and qualification review before publication",
  "Server-verified payments confirmed by signed webhook",
  "Encrypted transport and HttpOnly session cookies",
  "Patient-visible fee breakdown before checkout",
  "Explicit disclaimers on all AI-generated guidance",
];

export default async function AboutPage() {
  const [doctorResult, departmentResult, clinicResult] = await Promise.all([
    serverGet<Doctor[]>("/api/doctors?limit=8&sort=newest"),
    serverGet<Department[]>("/api/departments"),
    serverGet<Clinic[]>("/api/clinics"),
  ]);
  const doctors = doctorResult.data ?? [];
  const departments = new Map((departmentResult.data ?? []).map((department) => [department.id, department.name]));
  const clinics = (clinicResult.data ?? []).filter((clinic) => clinic.isActive);

  return (
    <>
      {/* Hero */}
      <section className="border-b border-border bg-[var(--brand-tint)] dark:bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card px-4 py-2 text-xs font-bold text-primary">
            About Medora
          </span>

          <h1 className="mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-[var(--brand-ink)] sm:text-5xl dark:text-foreground">
            Specialist care, minus the guesswork
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            Medora exists because finding a verified specialist with a real
            schedule and a clear fee should not take a week of phone calls. We
            connect patients with credential-checked doctors, private clinics
            and diagnostic centres — and keep every booking, payment and
            prescription in one organised record.
          </p>
        </div>
      </section>

      {/* Vision & mission */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-7 shadow-sm">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Eye className="size-6" />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-foreground">
              Our vision
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              A healthcare system where every patient can reach the right
              specialist within minutes — not days — regardless of where they
              live, with transparency baked into every step of the journey.
            </p>
          </div>

          <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-7 shadow-sm">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Target className="size-6" />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-foreground">
              Our mission
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              To make verified specialist care bookable, affordable and
              documented — guaranteeing real appointment slots, secure payments
              and organised appointment and prescription records.
            </p>
          </div>
        </div>

        {/* Principles */}
        <div className="mt-14">
          <div className="flex flex-col gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              <span className="h-px w-6 bg-primary/50" aria-hidden="true" />
              What we stand for
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-[var(--brand-ink)] dark:text-foreground">
              Four principles we never trade away
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {PRINCIPLES.map((principle) => {
              const Icon = principle.icon;

              return (
                <div
                  key={principle.title}
                  className="flex h-full gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-foreground">
                      {principle.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {principle.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live doctor directory sample */}
      <section className="border-y border-border bg-[var(--brand-tint)] py-16 sm:py-20 dark:bg-muted/40">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              <span className="h-px w-6 bg-primary/50" aria-hidden="true" />
              Doctors on Medora
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-[var(--brand-ink)] dark:text-foreground">
              Specialists currently listed
            </h2>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              These profiles are loaded from the live approved-doctors API. The list changes as doctors are approved or updated.
            </p>
          </div>

          {doctorResult.error ? (
            <p className="mt-8 rounded-2xl border border-destructive/30 bg-card p-6 text-sm text-destructive">
              Doctor profiles could not be loaded from the backend.
            </p>
          ) : doctors.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-dashed border-border bg-card p-8 text-sm text-muted-foreground">
              No approved doctor profiles are available yet.
            </p>
          ) : (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {doctors.slice(0, 4).map((doctor) => (
                <Link key={doctor.id} href={`/doctors/${doctor.id}`} className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
                  {doctor.avatarUrl ? (
                    <img src={doctor.avatarUrl} alt={doctor.name} className="h-44 w-full object-cover" />
                  ) : (
                    <div className="flex h-44 items-center justify-center bg-primary/5 text-3xl font-extrabold text-primary">
                      {doctor.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="font-bold text-foreground">{doctor.name}</h3>
                    <p className="mt-1 text-xs font-semibold text-primary">{departments.get(doctor.departmentId) ?? "Specialist"}</p>
                    <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{doctor.qualifications.join(" · ")}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{doctor.experienceYears} years experience</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Partner centres + standards */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              <Building2 className="size-4" />
              Published clinic directory
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--brand-ink)] dark:text-foreground">
              Clinics currently listed
            </h2>
            {clinicResult.error ? (
              <p className="mt-4 text-sm leading-7 text-destructive">
                Clinic records could not be loaded from the Medora API.
              </p>
            ) : clinics.length === 0 ? (
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                No active clinics are currently published in the backend.
              </p>
            ) : (
              <ul className="mt-5 space-y-3">
                {clinics.slice(0, 4).map((clinic) => (
                  <li key={clinic.id} className="rounded-xl border border-border bg-card p-4">
                    <p className="font-bold text-foreground">{clinic.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {[clinic.address, clinic.city].filter(Boolean).join(", ")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <Link
              href="/clinics"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
            >
              View all clinics
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-border bg-card p-7 shadow-sm">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              <Users className="size-4" />
              Core clinical standards
            </span>
            <ul className="mt-5 space-y-3">
              {STANDARDS.map((standard) => (
                <li key={standard} className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                  <BadgeCheck
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  {standard}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Clinical advisory and governance */}
      <section className="border-y border-border bg-[var(--brand-tint)] py-16 sm:py-20 dark:bg-muted/40">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
            <ShieldCheck className="size-4" /> Clinical oversight
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--brand-ink)] dark:text-foreground">
            A transparent clinical review process
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
            Medora currently publishes verified specialist profiles and records administrator credential-review decisions. Named medical advisory-board members are not listed in this release; the platform does not invent clinical identities or affiliations.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <article className="rounded-2xl border border-border bg-card p-6">
              <ShieldCheck className="size-6 text-primary" />
              <h3 className="mt-4 font-bold text-foreground">Credential review</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">An administrator checks the submitted licence number, certificate scan, qualifications and professional profile before publication.</p>
            </article>
            <article className="rounded-2xl border border-border bg-card p-6">
              <Stethoscope className="size-6 text-primary" />
              <h3 className="mt-4 font-bold text-foreground">Verified specialists</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Only approved and active doctor profiles are included in public discovery and appointment booking.</p>
            </article>
            <article className="rounded-2xl border border-border bg-card p-6">
              <HeartHandshake className="size-6 text-primary" />
              <h3 className="mt-4 font-bold text-foreground">Patient feedback</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Eligible completed appointments can produce patient reviews, which contribute to visible doctor ratings and platform feedback.</p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
