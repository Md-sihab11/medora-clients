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
  { icon: ShieldCheck, label: "Secure checkout" },
  { icon: BadgeCheck, label: "Approved doctor profiles" },
  { icon: Clock3, label: "Appointment details upfront" },
];

function getInitials(name: string) {
  return name
    .trim()
    .split(/\\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

export function HeroSection() {
  const doctorsQuery = useDoctors({ limit: 3, sort: "experience" });
  const featuredDoctors =
    doctorsQuery.data?.items
      .filter((doctor) => doctor.verificationStatus === "APPROVED")
      .slice(0, 3) ?? [];

  return (
    <section className="relative isolate overflow-hidden bg-[#063f39] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_20%,rgba(66,213,173,0.25),transparent_32%),radial-gradient(ellipse_at_10%_88%,rgba(31,151,130,0.24),transparent_34%),linear-gradient(125deg,#063b35_0%,#07564c_54%,#073e39_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-40 -z-10 size-[38rem] rounded-full border border-emerald-100/[0.08]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 -z-10 size-[28rem] rounded-full border border-emerald-100/[0.08]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 -z-10 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-emerald-200/20 to-transparent"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:px-10 lg:py-24">
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-emerald-200/20 bg-white/[0.08] px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.17em] text-emerald-100 shadow-sm backdrop-blur sm:text-[11px]"
          >
            <span className="flex size-6 items-center justify-center rounded-full bg-emerald-300/15 text-emerald-200">
              <Sparkles className="size-3.5" />
            </span>
            A clearer way to find specialist care
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, ease: EASE, delay: 0.04 }}
            className="max-w-[42rem] text-[2.8rem] font-semibold leading-[1.02] tracking-[-0.055em] text-white sm:text-6xl lg:text-[4.65rem]"
          >
            Find the right
            <span className="block text-emerald-300">specialist.</span>
            <span className="mt-1 block font-serif text-[0.88em] font-medium italic tracking-[-0.045em] text-white/90">
              Feel confident in every step.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.1 }}
            className="mt-6 max-w-xl text-sm leading-7 text-emerald-50/75 sm:text-base sm:leading-8"
          >
            Discover approved doctors, compare their qualifications and clinic
            details, then explore appointment times that work for you. The
            information you need to choose your next step, all in one place.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.15 }}
            className="mt-8 rounded-[1.65rem] border border-white/70 bg-white p-3.5 text-[#153f38] shadow-[0_24px_75px_rgba(0,25,22,0.26)] sm:p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-3 px-1">
              <div>
                <p className="text-sm font-extrabold tracking-tight text-[#153f38]">
                  Start your search
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#7b918a]">
                  Doctor, specialty or location
                </p>
              </div>
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#e8f5f1] text-[#08786e]">
                <Stethoscope className="size-[18px]" />
              </span>
            </div>

            <form action="/doctors" method="GET">
              <div className="grid gap-2 sm:grid-cols-[1.15fr_0.85fr_auto] sm:items-center">
                <label className="flex min-w-0 items-center gap-3 rounded-xl border border-[#e8efec] bg-[#fbfdfc] px-3 py-2.5 transition focus-within:border-[#0a8a7b] focus-within:ring-2 focus-within:ring-[#0a8a7b]/10">
                  <Stethoscope className="size-[18px] shrink-0 text-[#0b897b]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[9px] font-extrabold uppercase tracking-[0.13em] text-[#81958e]">
                      Specialist
                    </span>
                    <input
                      name="q"
                      type="text"
                      placeholder="e.g. Cardiology"
                      className="mt-0.5 w-full bg-transparent text-sm font-semibold text-[#153f38] outline-none placeholder:font-normal placeholder:text-[#9aaba5]"
                    />
                  </span>
                </label>

                <label className="flex min-w-0 items-center gap-3 rounded-xl border border-[#e8efec] bg-[#fbfdfc] px-3 py-2.5 transition focus-within:border-[#0a8a7b] focus-within:ring-2 focus-within:ring-[#0a8a7b]/10">
                  <MapPin className="size-[18px] shrink-0 text-[#0b897b]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[9px] font-extrabold uppercase tracking-[0.13em] text-[#81958e]">
                      Location
                    </span>
                    <input
                      name="city"
                      type="text"
                      placeholder="Your city"
                      className="mt-0.5 w-full bg-transparent text-sm font-semibold text-[#153f38] outline-none placeholder:font-normal placeholder:text-[#9aaba5]"
                    />
                  </span>
                </label>

                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#08786e] px-5 text-sm font-extrabold text-white shadow-lg shadow-[#08786e]/20 transition hover:-translate-y-0.5 hover:bg-[#06685f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08786e] sm:h-full sm:min-h-12"
                >
                  <Search className="size-4" />
                  <span>Search</span>
                  <ArrowRight className="size-4" />
                </button>
              </div>
            </form>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3"
          >
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 text-sm font-extrabold text-emerald-200 transition hover:text-white"
            >
              Explore all specialists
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

          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 border-t border-white/15 pt-5">
            {TRUST_POINTS.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 text-[11px] font-semibold text-emerald-50/75 sm:text-xs"
              >
                <Icon className="size-4 shrink-0 text-emerald-300" />
                {label}
              </span>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 22, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.72, ease: EASE, delay: 0.12 }}
          className="relative mx-auto w-full max-w-[36rem] lg:pl-2"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-7 rounded-[3rem] bg-emerald-300/[0.08] blur-2xl"
          />

          <div className="relative">
            <div className="mb-4 flex items-end justify-between gap-4 px-1">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.19em] text-emerald-200/75">
                  Meet the specialists
                </p>
                <h2 className="mt-1.5 text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Real profiles. Clear choices.
                </h2>
              </div>
              <Link
                href="/doctors"
                className="mb-0.5 inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-emerald-200 transition hover:text-white"
              >
                View all
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            {featuredDoctors.length > 0 ? (
              <div className="grid auto-rows-[minmax(9.5rem,1fr)] grid-cols-[1.08fr_0.92fr] gap-3 sm:auto-rows-[minmax(11rem,1fr)] sm:gap-4">
                {featuredDoctors.map((doctor, index) => (
                  <Link
                    key={doctor.id}
                    href={"/doctors/" + doctor.id}
                    aria-label={`View ${doctor.name}'s profile`}
                    className={
                      "group relative isolate min-h-0 overflow-hidden rounded-[1.55rem] border border-white/20 bg-[#0a4a42] shadow-[0_20px_55px_rgba(0,24,20,0.24)] transition duration-300 hover:-translate-y-1 hover:border-emerald-200/50 hover:shadow-[0_25px_65px_rgba(0,24,20,0.34)] " +
                      (index === 0
                        ? "row-span-2 min-h-[20rem] sm:min-h-[24rem]"
                        : "min-h-[9.5rem] sm:min-h-[11rem]")
                    }
                  >
                    <div className="absolute inset-0">
                      <DoctorCardImage
                        src={doctor.avatarUrl}
                        alt={doctor.name}
                        fallbackText={getInitials(doctor.name)}
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#032d28] via-[#032d28]/15 to-transparent" />

                    {doctor.verificationStatus === "APPROVED" ? (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#063f39]/75 px-2.5 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-white shadow-sm backdrop-blur-md sm:left-4 sm:top-4">
                        <BadgeCheck className="size-3.5 text-emerald-300" />
                        Verified
                      </span>
                    ) : null}

                    <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
                      <p
                        className={
                          "line-clamp-1 font-extrabold text-white " +
                          (index === 0 ? "text-base sm:text-lg" : "text-sm")
                        }
                      >
                        {doctor.name}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-emerald-50/75 sm:text-xs sm:leading-5">
                        {doctor.qualifications.slice(0, 2).join(" · ") ||
                          `${doctor.experienceYears} years experience`}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-200 transition group-hover:text-white">
                        View profile
                        <ArrowUpRight className="size-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[22rem] items-center justify-center rounded-[1.55rem] border border-dashed border-white/20 bg-white/[0.06] p-8 text-center backdrop-blur">
                <div>
                  <Stethoscope className="mx-auto size-10 text-emerald-200/70" />
                  <p className="mt-3 text-sm font-bold text-white">
                    Explore specialist profiles
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-5 text-emerald-50/60">
                    Browse doctors and compare their experience, qualifications
                    and clinic details.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200/20 bg-white/[0.08] px-4 py-3 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-300/15 text-emerald-200">
                  <ShieldCheck className="size-[18px]" />
                </span>
                <p className="text-[11px] font-semibold leading-5 text-emerald-50/80 sm:text-xs">
                  Explore qualifications, experience and clinic details before
                  you book.
                </p>
              </div>
              <Link
                href="/doctors"
                aria-label="Browse all doctors"
                className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-200 text-[#07564c] transition hover:bg-white"
              >
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
