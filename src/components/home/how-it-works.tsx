import {
  CalendarCheck2,
  CreditCard,
  FileText,
  MessageSquareHeart,
  Search,
} from "lucide-react";

const STEPS = [
  {
    icon: Search,
    title: "Find Doctor",
    description:
      "Search verified specialists by department, city, consultation fee or experience.",
  },
  {
    icon: CalendarCheck2,
    title: "Pick Slot",
    description:
      "Choose a published slot from the doctor's live availability calendar.",
  },
  {
    icon: CreditCard,
    title: "Instant Payment",
    description:
      "Complete Stripe checkout. The backend confirms the payment through its signed webhook.",
  },
  {
    icon: FileText,
    title: "Complete your visit",
    description:
      "After a completed appointment, your doctor can create a prescription stored in your account.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-20">
      <div className="flex flex-col gap-3 text-center">
        <span className="inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
          <span className="h-px w-6 bg-primary/50" aria-hidden="true" />
          How Medora works
          <span className="h-px w-6 bg-primary/50" aria-hidden="true" />
        </span>

        <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-[var(--brand-ink)] sm:text-4xl dark:text-foreground">
          Four steps from symptom to specialist
        </h2>

        <p className="mx-auto max-w-2xl text-base leading-7 text-muted-foreground">
          Browse approved specialists, choose live availability and track your
          appointment and payment status in your Medora account.
        </p>
      </div>

      <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => {
          const Icon = step.icon;

          return (
            <li
              key={step.title}
              className="relative flex h-full flex-col rounded-2xl border border-border bg-card p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5"
            >
              <span className="absolute right-4 top-4 text-4xl font-extrabold text-primary/10">
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" strokeWidth={2} />
              </span>

              <h3 className="mt-4 text-base font-bold text-foreground">
                {step.title}
              </h3>

              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                {step.description}
              </p>

              {index < STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-3 left-1/2 hidden h-6 w-px -translate-x-1/2 bg-gradient-to-b from-primary/40 to-transparent lg:block"
                />
              ) : null}
            </li>
          );
        })}
      </ol>

      <p className="mt-10 flex items-center justify-center gap-2 text-sm font-semibold text-muted-foreground">
        <MessageSquareHeart className="size-4 text-primary" />
        Need guidance first? Ask the{" "}
        <a href="/ai-assistant" className="text-primary underline-offset-4 hover:underline">
          AI Health Assistant
        </a>
        .
      </p>
    </section>
  );
}
