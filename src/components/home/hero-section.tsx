"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const TRUST_POINTS = [
  { icon: ShieldCheck, label: "Secure booking" },
  { icon: BadgeCheck, label: "Verified profiles" },
  { icon: Clock3, label: "Live availability" },
];

export function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#063f39] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_78%_18%,rgba(66,213,173,0.22),transparent_30%),radial-gradient(circle_at_12%_95%,rgba(31,151,130,0.28),transparent_32%),linear-gradient(125deg,#063b35_0%,#07564c_52%,#073e39_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-10 -z-10 size-[34rem] rounded-full border border-white/[0.07]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 top-24 -z-10 size-[22rem] rounded-full border border-white/[0.07]"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:py-24">
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200/20 bg-white/[0.08] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-100 shadow-sm backdrop-blur"
          >
            <Sparkles className="size-3.5 text-emerald-300" />
            Care that starts with clarity
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.04 }}
            className="max-w-2xl text-[2.65rem] font-semibold leading-[1.06] tracking-[-0.045em] text-white sm:text-6xl lg:text-[4.15rem]"
          >
            Healthcare, made
            <span className="mt-2 block font-serif font-medium italic tracking-[-0.035em] text-emerald-300">
              easier to navigate.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.1 }}
            className="mt-6 max-w-xl text-sm leading-7 text-emerald-50/80 sm:text-base sm:leading-8"
          >
            Find the right specialist, compare clinic details, and book an
            appointment with a clearer view of every next step.
          </motion.p>

          <motion.form
            action="/doctors"
            method="GET"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.16 }}
            className="mt-9 rounded-[1.6rem] border border-white/15 bg-white p-2.5 shadow-[0_24px_80px_rgba(0,25,22,0.28)] sm:p-3"
          >
            <div className="grid gap-2 sm:grid-cols-[1.2fr_0.9fr_auto] sm:items-center">
              <label className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-emerald-50/70">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f5f1] text-[#08786e]">
                  <Stethoscope className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#698078]">
                    Doctor or specialty
                  </span>
                  <input
                    name="q"
                    type="text"
                    placeholder="Cardiology, skin specialist..."
                    className="mt-1 w-full bg-transparent text-sm font-semibold text-[#163d36] outline-none placeholder:font-normal placeholder:text-[#91a39d]"
                  />
                </span>
              </label>

              <span className="hidden h-10 w-px bg-[#e7eeeb] sm:block" />

              <label className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-emerald-50/70">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f5f1] text-[#08786e]">
                  <MapPin className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#698078]">
                    Location
                  </span>
                  <input
                    name="city"
                    type="text"
                    placeholder="Your city"
                    className="mt-1 w-full bg-transparent text-sm font-semibold text-[#163d36] outline-none placeholder:font-normal placeholder:text-[#91a39d]"
                  />
                </span>
              </label>

              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#08786e] px-5 text-sm font-bold text-white shadow-lg shadow-[#08786e]/20 transition hover:-translate-y-0.5 hover:bg-[#06685f] sm:h-14"
              >
                <Search className="size-4" />
                <span className="sm:hidden lg:inline">Find a doctor</span>
                <span className="hidden sm:inline lg:hidden">Search</span>
                <ArrowRight className="size-4" />
              </button>
            </div>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.24 }}
            className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3"
          >
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-200 transition hover:text-white"
            >
              Explore all specialists
              <ArrowUpRight className="size-4" />
            </Link>
            <Link
              href="/#how-it-works"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white/65 transition hover:text-white"
            >
              How Medora works
              <ArrowRight className="size-4" />
            </Link>
          </motion.div>

          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-6">
            {TRUST_POINTS.map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-50/80">
                <Icon className="size-4 text-emerald-300" />
                {label}
              </span>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.12 }}
          className="relative mx-auto w-full max-w-[34rem]"
        >
          <div className="absolute -inset-5 rounded-[2.5rem] bg-emerald-300/[0.07] blur-2xl" />
          <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-br from-white/[0.16] to-white/[0.06] p-4 shadow-[0_32px_90px_rgba(0,24,20,0.34)] backdrop-blur-xl sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-5">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-300 text-[#06483f] shadow-lg shadow-emerald-950/20">
                  <HeartPulse className="size-6" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-white">Your care journey</p>
                  <p className="mt-0.5 text-[11px] font-medium text-emerald-50/60">A clearer way to get started</p>
                </div>
              </div>
              <span className="rounded-full border border-emerald-200/20 bg-emerald-200/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                Medora
              </span>
            </div>

            <div className="py-6">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-200/80">
                Start with what you need
              </p>
              <h2 className="mt-2 max-w-sm text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
                The right care begins with the right information.
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-6 text-emerald-50/65">
                Browse doctor profiles and understand your options before you book.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#073e38]/65 p-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-300/15 text-emerald-200">
                  <BadgeCheck className="size-5" />
                </span>
                <p className="mt-3 text-sm font-bold text-white">Doctor profiles</p>
                <p className="mt-1 text-xs leading-5 text-emerald-50/60">
                  Review qualifications, specialties and clinic details.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#073e38]/65 p-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-teal-300/15 text-teal-100">
                  <CalendarDays className="size-5" />
                </span>
                <p className="mt-3 text-sm font-bold text-white">Appointment slots</p>
                <p className="mt-1 text-xs leading-5 text-emerald-50/60">
                  Check published availability before choosing a time.
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-emerald-200/20 bg-emerald-300/[0.10] p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-200 text-[#07564c]">
                <CheckCircle2 className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white">Simple from search to booking</p>
                <p className="mt-1 text-[11px] leading-5 text-emerald-50/65">
                  Find a specialist. Compare your options. Book with confidence.
                </p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-emerald-200" />
            </div>
          </div>

          <p className="mt-4 text-center text-[11px] font-medium tracking-wide text-emerald-100/55">
            Thoughtful tools for a more informed care journey.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
