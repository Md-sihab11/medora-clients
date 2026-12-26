"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Clock3,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { DoctorCardImage } from "@/components/doctors/doctor-card-image";
import { useDoctors } from "@/lib/hooks/doctors";

const EASE = [0.22, 1, 0.36, 1] as const;

const TRUST_POINTS = [
  { icon: ShieldCheck, label: "Secure booking" },
  { icon: BadgeCheck, label: "Verified specialists" },
  { icon: Clock3, label: "Clear appointment details" },
];

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

export function HeroSection() {
  const doctorsQuery = useDoctors({ limit: 3, sort: "experience" });
  const featuredDoctors = doctorsQuery.data?.items.slice(0, 3) ?? [];

  return (
    <section className="relative isolate overflow-hidden bg-[#063f39] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_78%_18%,rgba(66,213,173,0.22),transparent_30%),radial-gradient(circle_at_12%_95%,rgba(31,151,130,0.28),transparent_32%),linear-gradient(125deg,#063b35_0%,#07564c_52%,#073e39_100%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute -right-28 top-10 -z-10 size-[34rem] rounded-full border border-white/[0.07]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 top-24 -z-10 size-[22rem] rounded-full border border-white/[0.07]" />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:py-24">
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200/20 bg-white/[0.08] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-100 shadow-sm backdrop-blur"
          >
            <Sparkles className="size-3.5 text-emerald-300" />
            Care begins with the right choice
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.04 }}
            className="max-w-2xl text-[2.65rem] font-semibold leading-[1.06] tracking-[-0.045em] text-white sm:text-6xl lg:text-[4.15rem]"
          >
            Better care starts with
            <span className="mt-2 block font-serif font-medium italic tracking-[-0.035em] text-emerald-300">
              the right specialist.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.1 }}
            className="mt-6 max-w-xl text-sm leading-7 text-emerald-50/80 sm:text-base sm:leading-8"
          >
            Explore verified doctors, compare qualifications and clinic
            details, and choose an appointment time that fits your day. Medora
            brings the important details together, so you can make a more
            informed choice with confidence.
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
              Find your specialist
              <ArrowUpRight className="size-4" />
            </Link>
            <Link
              href="/how-it-works"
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
          <div aria-hidden="true" className="absolute -inset-5 rounded-[2.5rem] bg-emerald-300/[0.07] blur-2xl" />
          <div className="relative rounded-[2rem] border border-white/15 bg-gradient-to-br from-white/[0.16] to-white/[0.06] p-4 shadow-[0_32px_90px_rgba(0,24,20,0.34)] backdrop-blur-xl sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-200/80">
                  Meet your care team
                </p>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Specialists you can explore
                </h2>
              </div>
              <span className="rounded-full border border-emerald-200/20 bg-emerald-200/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                Medora doctors
              </span>
            </div>

            {featuredDoctors.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {featuredDoctors.map((doctor, index) => (
                  <Link
                    key={doctor.id}
                    href={"/doctors/" + doctor.id}
                    className={
                      "group relative isolate block overflow-hidden rounded-2xl border border-white/15 bg-[#0a4a42] shadow-lg " +
                      (index === 0 ? "row-span-2 min-h-[21rem] sm:min-h-[25rem]" : "min-h-[10rem] sm:min-h-[12rem]")
                    }
                  >
                    <div className="absolute inset-0">
                      <DoctorCardImage
                        src={doctor.avatarUrl}
                        alt={doctor.name}
                        fallbackText={getInitials(doctor.name)}
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#032d28] via-[#032d28]/10 to-transparent" />
                    <div className="absolute left-3 top-3">
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#063f39]/75 px-2 py-1 text-[9px] font-bold text-white backdrop-blur">
                        <BadgeCheck className="size-3 text-emerald-300" />
                        Verified
                      </span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                      <p className="line-clamp-1 text-sm font-bold text-white sm:text-base">
                        {doctor.name}
                      </p>
                      <p className="mt-1 line-clamp-1 text-[10px] leading-4 text-emerald-50/75 sm:text-xs">
                        {doctor.qualifications.slice(0, 2).join(" · ") || (doctor.experienceYears + " years experience")}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-200">
                        View profile <ArrowUpRight className="size-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[21rem] items-center justify-center rounded-2xl border border-dashed border-white/20 bg-[#073e38]/50 p-8 text-center">
                <div>
                  <Stethoscope className="mx-auto size-10 text-emerald-200/70" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    Doctor profiles are loading
                  </p>
                  <p className="mt-1 text-xs leading-5 text-emerald-50/60">
                    Browse verified specialists and explore their profiles.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200/20 bg-emerald-300/[0.10] px-4 py-3">
              <div>
                <p className="text-xs font-bold text-white">Make an informed choice</p>
                <p className="mt-1 text-[11px] leading-5 text-emerald-50/65">
                  Review experience, qualifications and clinic details.
                </p>
              </div>
              <Link href="/doctors" aria-label="Browse all specialists" className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-200 text-[#07564c] transition hover:bg-white">
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
          <p className="mt-4 text-center text-[11px] font-medium tracking-wide text-emerald-100/55">
            Doctor photos and profiles are loaded from Medora.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
