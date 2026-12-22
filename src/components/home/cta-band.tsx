import Link from "next/link";
import { ArrowRight, CalendarDays, MessageCircleHeart } from "lucide-react";

export function CtaBand() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b8878] via-[#08685e] to-[#06463f] px-7 py-12 shadow-2xl shadow-emerald-950/20 sm:px-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-12 h-72 w-72 rounded-full border border-white/10"
        />

        <div className="relative flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Find a specialist and check live availability
            </h2>
            <p className="mt-3 text-sm leading-7 text-emerald-50/85 sm:text-base">
              Compare approved doctor profiles, view their published slots and
              follow your appointment status. The AI assistant can also help
              suggest a department based on the symptoms you enter.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#07574d] shadow-lg transition hover:bg-emerald-50"
            >
              <CalendarDays className="size-4" />
              Find a specialist
              <ArrowRight className="size-4" />
            </Link>

            <Link
              href="/ai-assistant"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <MessageCircleHeart className="size-4" />
              Ask the AI assistant
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
