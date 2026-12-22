
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#f5faf7]">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-100/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-teal-100/50 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:py-24">

        {/* Left Content */}
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-[#08786e] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            YOUR HEALTH, OUR PRIORITY
          </div>

          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.15] tracking-tight text-[#123f39] sm:text-5xl lg:text-[58px]">
            Better Healthcare.
            <span className="mt-2 block text-[#0b8878]">
              Better Life.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            Find trusted doctors, explore medical specialties, and book
            appointments with ease. Your journey to better health starts here.
          </p>

          {/* Search Form */}
          <form
            action="/doctors"
            method="GET"
            className="mt-9 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-emerald-950/5"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                <Stethoscope size={19} className="shrink-0 text-[#0b8878]" />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="doctor-search"
                    className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    Doctor or Specialty
                  </label>
                  <input
                    id="doctor-search"
                    name="search"
                    type="text"
                    placeholder="Search doctors..."
                    className="w-full bg-transparent text-sm font-medium text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                <MapPin size={19} className="shrink-0 text-[#0b8878]" />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="location-search"
                    className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    Location
                  </label>
                  <input
                    id="location-search"
                    name="city"
                    type="text"
                    placeholder="Enter your city"
                    className="w-full bg-transparent text-sm font-medium text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#08786e] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-[#06665d] sm:py-3.5"
            >
              <Search size={18} />
              Find a Doctor
              <ArrowRight size={17} />
            </button>
          </form>

          {/* CTA Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#08786e] transition hover:text-[#064e46]"
            >
              Explore Doctors
              <ArrowUpRight size={16} />
            </Link>

            <Link
              href="/#how-it-works"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#08786e]"
            >
              How It Works
              <ArrowRight size={15} />
            </Link>
          </div>

          {/* Trust Points */}
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-200 pt-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <ShieldCheck size={17} className="text-[#0b8878]" />
              Secure Booking
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <CheckCircle2 size={17} className="text-[#0b8878]" />
              Verified Doctors
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <CalendarCheck size={17} className="text-[#0b8878]" />
              Easy Appointments
            </div>
          </div>
        </div>

        {/* Right Visual */}
        <div className="relative mx-auto w-full max-w-[540px]">
          <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-[36px] bg-gradient-to-br from-[#0b8878] via-[#08685e] to-[#06463f] p-8 shadow-2xl shadow-emerald-950/20 sm:p-12">

            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10" />
            <div className="absolute -bottom-20 -left-12 h-72 w-72 rounded-full border border-white/10" />

            <div className="relative flex h-48 w-48 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-2xl backdrop-blur-sm sm:h-60 sm:w-60">
              <div className="absolute inset-4 rounded-full border border-white/15" />
              <HeartPulseIcon />
            </div>

            {/* Floating Card */}
            <div className="absolute left-4 top-8 rounded-2xl border border-white/30 bg-white/95 p-4 shadow-xl sm:left-7 sm:top-12">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-[#08786e]">
                  <ShieldCheck size={21} />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Trusted Care
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Your health comes first
                  </p>
                </div>
              </div>
            </div>

            {/* Floating Card */}
            <div className="absolute bottom-8 right-4 rounded-2xl border border-white/30 bg-white/95 p-4 shadow-xl sm:bottom-12 sm:right-7">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-[#08786e]">
                  <CalendarCheck size={21} />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Easy Booking
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Appointments made simple
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-xs font-medium text-slate-400">
            Quality healthcare, made accessible.
          </p>
        </div>
      </div>
    </section>
  );
}

function HeartPulseIcon() {
  return (
    <div className="relative flex h-32 w-32 items-center justify-center rounded-[32px] border border-white/20 bg-white/10 shadow-inner sm:h-40 sm:w-40">
      <Stethoscope
        size={88}
        strokeWidth={1.1}
        className="text-emerald-50 sm:h-28 sm:w-28"
      />
      <span className="absolute -bottom-3 -right-3 flex h-12 w-12 items-center justify-center rounded-2xl border-4 border-[#08685e] bg-white text-[#08786e]">
        <HeartPulse size={23} />
      </span>
    </div>
  );
}
