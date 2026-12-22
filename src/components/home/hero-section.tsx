"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#07554c] via-[#054a42] to-[#03332e] text-white">
      {/* Ambient deep-teal glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-400/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-teal-300/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto grid w-[min(1200px,calc(100%-36px))] items-center gap-14 py-16 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:py-24">
        {/* Left content */}
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-bold tracking-[0.14em] text-emerald-100 backdrop-blur-sm"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
            YOUR HEALTH, OUR PRIORITY
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.05 }}
            className="max-w-2xl font-serif text-4xl font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[58px]"
          >
            Better Healthcare.
            <span className="mt-2 block italic text-emerald-300">
              Better Life.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.12 }}
            className="mt-6 max-w-xl text-base leading-8 text-emerald-100/80 sm:text-lg"
          >
            Find trusted doctors, explore medical specialties, and book
            appointments with ease. Your journey to better health starts here.
          </motion.p>

          {/* Search form */}
          <motion.form
            action="/doctors"
            method="GET"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.18 }}
            className="mt-9 rounded-2xl border border-white/20 bg-white/10 p-3 shadow-2xl shadow-[#002b27]/35 backdrop-blur-xl"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/95 px-4 py-3 text-[#0d3f37]">
                <Stethoscope size={19} className="shrink-0 text-[#08786e]" />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="doctor-search"
                    className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#5e776d]"
                  >
                    Doctor or Specialty
                  </label>
                  <input
                    id="doctor-search"
                    name="q"
                    type="text"
                    placeholder="Search doctors..."
                    className="w-full bg-transparent text-sm font-medium text-[#0d3f37] outline-none placeholder:text-[#7c9288]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/95 px-4 py-3 text-[#0d3f37]">
                <MapPin size={19} className="shrink-0 text-[#08786e]" />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="location-search"
                    className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#5e776d]"
                  >
                    Location
                  </label>
                  <input
                    id="location-search"
                    name="city"
                    type="text"
                    placeholder="Enter your city"
                    className="w-full bg-transparent text-sm font-medium text-[#0d3f37] outline-none placeholder:text-[#7c9288]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-4 text-sm font-bold text-[#054a42] shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:bg-emerald-50 sm:py-3.5"
            >
              <Search size={18} />
              Find a Doctor
              <ArrowRight size={17} />
            </button>
          </motion.form>

          {/* CTA links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.26 }}
            className="mt-6 flex flex-wrap items-center gap-5"
          >
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-200 transition hover:text-white"
            >
              Explore Doctors
              <ArrowUpRight size={16} />
            </Link>

            <Link
              href="/#how-it-works"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-100/75 transition hover:text-white"
            >
              How It Works
              <ArrowRight size={15} />
            </Link>
          </motion.div>

          {/* Trust points */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.32 }}
            className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-6"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-emerald-100/85">
              <ShieldCheck size={17} className="text-emerald-300" />
              Secure Booking
            </span>
            <span className="flex items-center gap-2 text-xs font-semibold text-emerald-100/85">
              <CheckCircle2 size={17} className="text-emerald-300" />
              Verified Doctors
            </span>
            <span className="flex items-center gap-2 text-xs font-semibold text-emerald-100/85">
              <CalendarCheck size={17} className="text-emerald-300" />
              Easy Appointments
            </span>
          </motion.div>
        </div>

        {/* Right visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
          className="relative mx-auto w-full max-w-[540px]"
        >
          <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-[36px] border border-white/20 bg-white/10 p-8 shadow-2xl shadow-[#002b27]/40 backdrop-blur-md sm:p-12">
            <div
              aria-hidden="true"
              className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/15"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-20 -left-12 h-72 w-72 rounded-full border border-white/15"
            />

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative flex h-48 w-48 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white shadow-2xl backdrop-blur-md sm:h-60 sm:w-60"
            >
              <div className="absolute inset-4 rounded-full border border-white/15" />
              <Stethoscope
                size={88}
                strokeWidth={1.1}
                className="text-emerald-100 sm:h-28 sm:w-28"
              />
              <span className="absolute -bottom-3 -right-3 flex h-12 w-12 items-center justify-center rounded-2xl border-4 border-[#054a42] bg-white text-[#054a42] shadow-lg">
                <HeartPulse size={23} />
              </span>
            </motion.div>

            {/* Floating card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5, ease: EASE }}
              className="absolute left-4 top-8 rounded-2xl border border-white/25 bg-[#03332e]/85 p-4 text-white shadow-xl backdrop-blur-xl sm:left-7 sm:top-12"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-200">
                  <ShieldCheck size={21} />
                </span>
                <div>
                  <p className="text-xs font-bold text-white">Trusted Care</p>
                  <p className="mt-1 text-[10px] text-emerald-100/75">
                    Your health comes first
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Floating card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.6, ease: EASE }}
              className="absolute bottom-8 right-4 rounded-2xl border border-white/25 bg-[#03332e]/85 p-4 text-white shadow-xl backdrop-blur-xl sm:bottom-12 sm:right-7"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-300/20 text-teal-200">
                  <CalendarCheck size={21} />
                </span>
                <div>
                  <p className="text-xs font-bold text-white">Easy Booking</p>
                  <p className="mt-1 text-[10px] text-emerald-100/75">
                    Appointments made simple
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          <p className="mt-4 text-center text-xs font-medium text-emerald-100/75">
            Quality healthcare, made accessible.
          </p>
        </motion.div>
      </div>
    </section>
  );
}