import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CreditCard,
  FileText,
  LifeBuoy,
  Lock,
  RefreshCcw,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react";
import { HowItWorks } from "@/components/home/how-it-works";
import { SectionHeading } from "@/components/shared/section-heading";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Four steps from symptom to specialist: find a verified doctor, pick a real slot, pay securely and get your consultation.",
};

const DETAILS = [
  {
    icon: Stethoscope,
    title: "Search with intent",
    description:
      "Filter by department, city, consultation fee and years of experience. Every profile is credential-reviewed before it goes live.",
  },
  {
    icon: CalendarCheck2,
    title: "Published availability slots",
    description:
      "Doctors publish available appointment slots. The backend checks and reserves the selected slot when a patient books.",
  },
  {
    icon: Lock,
    title: "Protected payments",
    description:
      "Checkout runs on Stripe. The backend calculates the amount and updates appointment payment status only after its signed webhook confirms the payment.",
  },
  {
    icon: FileText,
    title: "Your record, organised",
    description:
      "After a completed appointment, the doctor can create a prescription that is saved to the patient's account.",
  },
];

const FAQS = [
  {
    question: "Do I need an account to browse doctors?",
    answer:
      "No. Anyone can search specialists, review qualifications and inspect open slots. An account is only required to book, pay or use the AI Health Assistant.",
  },
  {
    question: "How do I become a specialist on Medora?",
    answer:
      "Register as a patient, open your profile and submit the specialist application with your department, clinics, qualifications, experience, fee and license number. An administrator reviews the credentials before the profile is published.",
  },
  {
    question: "Can I cancel a booked appointment?",
    answer:
      "Patients can cancel eligible unpaid booked appointments from the dashboard. Appointments with a pending payment or a successful payment cannot currently be cancelled through the API.",
  },
  {
    question: "Is the AI Health Assistant a diagnosis?",
    answer:
      "No. It offers triage guidance, suggests an appropriate department and matches available specialists. It never diagnoses or prescribes, and it is not a substitute for professional medical evaluation.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-border bg-[var(--brand-tint)] dark:bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card px-4 py-2 text-xs font-bold text-primary">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            The Medora workflow
          </span>

          <h1 className="mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-[var(--brand-ink)] sm:text-5xl dark:text-foreground">
            From symptom to specialist in{" "}
            <span className="text-primary">four steps</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            No phone queues, no paper registers. Every step below happens inside
            one platform — and every appointment leaves a permanent, organised
            record behind.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
            >
              Start with step one
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/ai-assistant"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-bold text-foreground transition hover:border-primary/40 hover:text-primary"
            >
              Not sure which doctor?
            </Link>
          </div>
        </div>
      </section>

      {/* 4-step workflow */}
      <HowItWorks />

      {/* What happens at each step */}
      <section className="border-y border-border bg-[var(--brand-tint)] py-16 sm:py-20 dark:bg-muted/40">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="Built for certainty"
            title="What makes each step trustworthy"
            description="The rules that keep bookings, payments and records honest."
          />

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DETAILS.map((detail) => {
              const Icon = detail.icon;

              return (
                <div
                  key={detail.title}
                  className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm"
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="mt-5 text-base font-bold text-foreground">
                    {detail.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {detail.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20">
        <SectionHeading
          eyebrow="Questions"
          title="Frequently asked questions"
        />

        <div className="mt-10 space-y-4">
          {FAQS.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-border bg-card p-5 shadow-sm open:border-primary/30"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-foreground sm:text-base">
                {faq.question}
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-12 rounded-3xl border border-primary/20 bg-primary/5 p-7 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <LifeBuoy className="size-6" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-foreground">
            Still unsure where to start?
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Describe your symptoms to the AI Health Assistant and it will
            recommend a department and matching specialists.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/ai-assistant"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
            >
              Ask the assistant
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-bold text-foreground transition hover:border-primary/40"
            >
              <ShieldCheck className="size-4" />
              Contact support
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
