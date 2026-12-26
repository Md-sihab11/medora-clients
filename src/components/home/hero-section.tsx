"use client";

import Image from "next/image";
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
  Stethoscope,
} from "lucide-react";
import { DoctorCardImage } from "@/components/doctors/doctor-card-image";
import { useDoctors } from "@/lib/hooks/doctors";

const EASE = [0.22, 1, 0.36, 1] as const;

const TRUST_POINTS = [
  { icon: ShieldCheck, label: "Secure booking" },
  { icon: BadgeCheck, label: "Approved doctor profiles" },
  { icon: Clock3, label: "Appointment details upfront" },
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
  const featuredDoctors =
    doctorsQuery.data?.items
      .filter((doctor) => doctor.verificationStatus === "APPROVED")
      .slice(0, 3) ?? [];
  const approvedDoctorCount = doctorsQuery.data?.meta?.total;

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

      <div className="mx-auto grid max-w-7xl items-center gap-9 px-5 py-10 sm:gap-10 sm:px-8 sm:py-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:px-10 lg:py-14">
        <div className="relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="max-w-[40rem] text-[2.65rem] font-semibold leading-[1.04] tracking-[-0.055em] text-white sm:text-6xl lg:text-[4.1rem]"
          >
            Find the right
            <span className="block text-emerald-300">specialist.</span>
            <span className="mt-1 block font-serif text-[0.86em] font-medium italic tracking-[-0.045em] text-white/90">
              Feel confident in every step.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.06 }}
            className="mt-4 max-w-xl text-sm leading-7 text-emerald-50/75 sm:text-base sm:leading-8"
          >
            Discover approved doctors, compare their qualifications and clinic
            details, then explore appointment times that work for you. The
            information you need to choose your next step, all in one place.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}
            className="mt-6 rounded-[1.5rem] border border-white/70 bg-white p-3 text-[#153f38] shadow-[0_20px_60px_rgba(0,25,22,0.24)] sm:p-3.5"
          >
            <div className="mb-2.5 flex items-center justify-between gap-3 px-1">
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
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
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

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 border-t border-white/15 pt-4">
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
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: EASE, delay: 0.08 }}
          className="relative mx-auto w-full max-w-[34rem] lg:pl-2"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-5 rounded-[2.5rem] bg-emerald-300/[0.09] blur-2xl"
          />

          <div className="relative isolate overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-br from-white/[0.14] via-emerald-100/[0.06] to-white/[0.03] shadow-[0_28px_80px_rgba(0,24,20,0.28)]">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_22%,rgba(115,236,202,0.23),transparent_52%),linear-gradient(180deg,rgba(255,255,255,0.04),rgba(1,39,34,0.06))]"
            />
            <div className="relative aspect-[1.35] w-full sm:aspect-[1.35] lg:aspect-[1.28]">
              <Image
                src="https://images.pexels.com/photos/5452242/pexels-photo-5452242.jpeg?cs=srgb&dl=pexels-tima-miroshnichenko-5452242.jpg&fm=jpg"
                alt="Three medical professionals standing together with their arms crossed"
                fill
                unoptimized
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover object-center"
              />

              <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#063f39]/75 px-3 py-2 text-[10px] font-extrabold uppercase tracking-[0.13em] text-emerald-50 shadow-lg backdrop-blur-md sm:left-5 sm:top-5">
                <BadgeCheck className="size-3.5 text-emerald-300" />
                Care from trusted specialists
              </div>

              {typeof approvedDoctorCount === "number" ? (
                <div className="absolute right-4 top-4 rounded-2xl border border-white/20 bg-white/95 px-3.5 py-2.5 text-[#123f37] shadow-xl backdrop-blur-md sm:right-5 sm:top-5 sm:px-4">
                  <p className="text-xl font-black leading-none tracking-tight sm:text-2xl">
                    {approvedDoctorCount.toLocaleString("en-US")}
                  </p>
                  <p className="mt-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-[#698078]">
                    Approved doctors
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200/20 bg-white/[0.09] px-4 py-3 backdrop-blur-md sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              {featuredDoctors.length > 0 ? (
                <div className="flex shrink-0 -space-x-3">
                  {featuredDoctors.map((doctor) => (
                    <Link
                      key={doctor.id}
                      href={"/doctors/" + doctor.id}
                      aria-label={"View " + doctor.name + "'s profile"}
                      title={doctor.name}
                      className="group relative size-10 overflow-hidden rounded-full border-2 border-[#07564c] bg-emerald-100 shadow-sm transition hover:z-10 hover:scale-110"
                    >
                      <DoctorCardImage
                        src={doctor.avatarUrl}
                        alt={doctor.name}
                        fallbackText={getInitials(doctor.name)}
                      />
                    </Link>
                  ))}
                </div>
              ) : (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-300/15 text-emerald-200">
                  <Stethoscope className="size-5" />
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-white sm:text-sm">
                  Featured specialists
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-emerald-50/65 sm:text-xs">
                  {typeof approvedDoctorCount === "number"
                    ? approvedDoctorCount.toLocaleString("en-US") + " approved profiles to explore"
                    : "Explore doctor profiles on Medora"}
                </p>
              </div>
            </div>

            <Link
              href="/doctors"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-200 px-3.5 py-2.5 text-xs font-extrabold text-[#07564c] transition hover:bg-white"
            >
              View profiles
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
