import type { Metadata } from "next";
import {
  Clock3,
  Headphones,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata: Metadata = {
  title: "Contact & Support",
  description:
    "Reach the Medora support team — appointment help, payment questions, specialist applications and medical emergencies.",
};

const CHANNELS = [
  {
    icon: Phone,
    title: "Patient helpline",
    value: "+880 1700-000000",
    detail: "Daily, 8:00 AM – 11:00 PM",
  },
  {
    icon: Mail,
    title: "Email support",
    value: "support@medora.health",
    detail: "Replies within 24 hours",
  },
  {
    icon: MessageSquareText,
    title: "Support tickets",
    value: "Dashboard → Support",
    detail: "Tracked, with full history",
  },
  {
    icon: MapPin,
    title: "Head office",
    value: "House 42, Road 11, Banani",
    value2: "Dhaka 1213, Bangladesh",
    detail: "Sat – Thu, 9:00 AM – 6:00 PM",
  },
];

const TOPICS = [
  {
    icon: Stethoscope,
    title: "Booking & consultations",
    help: "Change or cancel an appointment, join a video call, or ask about a specialist's availability.",
  },
  {
    icon: Headphones,
    title: "Account & specialist applications",
    help: "Registration issues, profile edits, credential verification status and license reviews.",
  },
  {
    icon: ShieldAlert,
    title: "Payments & refunds",
    help: "Stripe checkout problems, missing receipts, failed captures and refund timelines.",
  },
];

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-border bg-[var(--brand-tint)] dark:bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card px-4 py-2 text-xs font-bold text-primary">
            <Headphones className="size-3.5" />
            We answer within 24 hours
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-[var(--brand-ink)] sm:text-5xl dark:text-foreground">
            Contact & support
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            Appointment trouble, payment questions or a specialist application —
            pick a channel below and we will get back to you.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CHANNELS.map((channel) => {
              const Icon = channel.icon;

              return (
                <div
                  key={channel.title}
                  className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <p className="mt-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {channel.title}
                  </p>
                  <p className="mt-1.5 break-words text-sm font-extrabold text-foreground">
                    {channel.value}
                    {channel.value2 ? (
                      <>
                        <br />
                        {channel.value2}
                      </>
                    ) : null}
                  </p>
                  <p className="mt-auto pt-2 text-xs leading-5 text-muted-foreground">
                    {channel.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Form + topics */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight text-foreground">
              Send us a message
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
              Fill in the form and our support desk will respond by email. For
              anything urgent, call the helpline instead.
            </p>
            <ContactForm />
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-extrabold tracking-tight text-foreground">
                What can we help with?
              </h2>
              <ul className="mt-5 space-y-5">
                {TOPICS.map((topic) => {
                  const Icon = topic.icon;

                  return (
                    <li key={topic.title} className="flex gap-3.5">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="size-5" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {topic.title}
                        </p>
                        <p className="mt-1 text-xs leading-6 text-muted-foreground">
                          {topic.help}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-500/25 dark:bg-rose-500/10">
              <span className="flex size-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                <ShieldAlert className="size-5" />
              </span>
              <h3 className="mt-4 text-sm font-extrabold text-rose-700 dark:text-rose-400">
                Medical emergency?
              </h3>
              <p className="mt-1.5 text-xs leading-6 text-rose-600/90 dark:text-rose-300/90">
                Medora is not an emergency service. If someone is in immediate
                danger, call 999 or go to the nearest emergency department. Our
                AI assistant never replaces urgent care.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
