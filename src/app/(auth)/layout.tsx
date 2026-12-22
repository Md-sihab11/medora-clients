import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";

const HIGHLIGHTS = [
  {
    icon: BadgeCheck,
    title: "Credential-checked specialists",
    description:
      "Every doctor is reviewed by an administrator before their profile goes live.",
  },
  {
    icon: CalendarCheck,
    title: "Guaranteed slots",
    description:
      "Availability is authored by the doctor and locked the moment you book.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Stripe payments",
    description:
      "Amounts are calculated server-side and confirmed by a signed webhook.",
  },
  {
    icon: Sparkles,
    title: "AI-guided triage",
    description:
      "Describe symptoms and get a department recommendation in seconds.",
  },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-[#07574d] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-16 h-96 w-96 rounded-full bg-teal-400/10 blur-3xl"
        />

        <Link href="/" className="group relative flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20 transition group-hover:bg-white/25">
            <Stethoscope size={22} strokeWidth={2.3} />
          </span>
          <span className="text-xl font-extrabold tracking-tight">
            medora<span className="text-emerald-300">.</span>
          </span>
        </Link>

        <div className="relative max-w-md">
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Specialist care, minus the guesswork.
          </h2>
          <p className="mt-4 text-sm leading-7 text-emerald-100/75">
            Join thousands of patients who book verified specialists, pay
            securely and keep every prescription in one organised record.
          </p>

          <ul className="mt-8 space-y-5">
            {HIGHLIGHTS.map((highlight) => {
              const Icon = highlight.icon;

              return (
                <li key={highlight.title} className="flex gap-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold">{highlight.title}</p>
                    <p className="mt-1 text-xs leading-6 text-emerald-100/65">
                      {highlight.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative flex items-center gap-2 text-xs text-emerald-100/50">
          <ArrowRight className="size-3.5" />
          Not a member yet? Registration takes under a minute.
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center px-5 py-10 sm:px-10 sm:py-14">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
