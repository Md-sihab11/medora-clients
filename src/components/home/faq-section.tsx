import { Plus } from "lucide-react";

const FAQS = [
  {
    question: "How do I find and book a specialist?",
    answer:
      "Search by doctor name, specialty or city. Open a doctor profile to review qualifications, experience, clinic details and available appointment slots, then choose a suitable time.",
  },
  {
    question: "Are the doctors listed on Medora verified?",
    answer:
      "Medora's public specialist directory displays approved doctor profiles. You can review the information available on each profile before choosing a specialist.",
  },
  {
    question: "When is my Stripe payment confirmed?",
    answer:
      "Medora confirms a payment after the server receives and verifies Stripe's payment notification. A successful redirect alone is not proof of payment. Once confirmed, your dashboard shows the payment status and available transaction reference.",
  },
  {
    question: "Does a confirmed payment mean my appointment is approved?",
    answer:
      "These are separate statuses. Payment confirmation means the transaction was successful. Check the appointment status in your dashboard for the current booking decision and updates.",
  },
  {
    question: "Can I cancel an appointment after paying?",
    answer:
      "Paid appointments cannot currently be cancelled through the self-service dashboard. Please contact Medora support for help with a paid booking.",
  },
  {
    question: "Where can I find my prescription?",
    answer:
      "When your doctor adds a prescription after a completed consultation, it is saved to your account and can be viewed from the patient dashboard.",
  },
  {
    question: "Can the AI Health Assistant diagnose my condition?",
    answer:
      "No. The AI Health Assistant is for general information and guidance only. It does not replace a qualified healthcare professional's advice, diagnosis or treatment.",
  },
];

export function FaqSection() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
          Frequently asked questions
        </span>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--brand-ink)] sm:text-4xl dark:text-foreground">
          Good to know before you book
        </h2>
        <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
          Helpful answers about finding a specialist, booking an appointment
          and managing your Medora account.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-5xl items-start gap-3 md:grid-cols-2">
        {FAQS.map((item, index) => (
          <details
            key={item.question}
            className="group h-fit self-start rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/25 hover:shadow-md"
            open={index === 0}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-bold text-foreground marker:hidden [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-open:rotate-45">
                <Plus className="size-4" />
              </span>
            </summary>
            <p className="mt-4 border-t border-border pt-4 text-sm leading-7 text-muted-foreground">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
