"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Quote,
  Star,
  ThumbsUp,
  Users,
} from "lucide-react";

const METRICS = [
  { value: "10,000+", label: "Consultations completed", icon: Users },
  { value: "98.4%", label: "Patient satisfaction", icon: ThumbsUp },
  { value: "250+", label: "Verified specialists", icon: BadgeCheck },
  { value: "4.9/5", label: "Average doctor rating", icon: Star },
];

const TESTIMONIALS = [
  {
    quote:
      "I woke up with chest tightness and had a cardiologist appointment the same morning. The slot was real, the payment took seconds, and the prescription landed in my dashboard before I got home.",
    name: "Nusrat Jahan",
    role: "Patient · Cardiology follow-up",
    rating: 5,
  },
  {
    quote:
      "As a consulting physician, my schedule finally lives in one place. I create slots between rounds, see my queue in order, and issue digital prescriptions without touching paper.",
    name: "Dr. Imran Hossain",
    role: "Cardiologist · Medora partner clinic",
    rating: 5,
  },
  {
    quote:
      "The AI assistant told me which department I needed before I wasted a week guessing. It recommended a neurologist, and it was right.",
    name: "Tanvir Ahmed",
    role: "Patient · Neurology",
    rating: 4,
  },
  {
    quote:
      "Booking for my mother used to mean three phone calls and a rickshaw. Now I pick a slot, pay, and get reminders — all from my phone.",
    name: "Farhana Karim",
    role: "Patient · Orthopedics",
    rating: 5,
  },
];

function MetricCard({ metric }: { metric: (typeof METRICS)[number] }) {
  const Icon = metric.icon;

  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-6 text-center backdrop-blur-sm">
      <span className="flex size-11 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
        <Icon className="size-5" />
      </span>
      <p className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        {metric.value}
      </p>
      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100/70">
        {metric.label}
      </p>
    </div>
  );
}

export function TrustMetrics() {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = TESTIMONIALS.length;

  useEffect(() => {
    if (isPaused || count <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [isPaused, count]);

  const previous = () => setIndex((current) => (current - 1 + count) % count);
  const next = () => setIndex((current) => (current + 1) % count);

  const active = TESTIMONIALS[index];

  return (
    <section className="relative overflow-hidden bg-[var(--brand-deep)] py-16 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Metrics banner */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {METRICS.map((metric) => (
            <MetricCard key={metric.label} metric={metric} />
          ))}
        </div>

        {/* Testimonials */}
        <div className="mt-16">
          <div className="flex flex-col gap-3 text-center">
            <span className="inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
              <span className="h-px w-6 bg-emerald-400/50" aria-hidden="true" />
              Patient feedback
              <span className="h-px w-6 bg-emerald-400/50" aria-hidden="true" />
            </span>
            <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Trusted by patients and specialists alike
            </h2>
          </div>

          <div
            className="mx-auto mt-10 max-w-3xl"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
          >
            <figure className="rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur-sm sm:p-9">
              <Quote className="size-8 text-emerald-300/70" aria-hidden="true" />

              <blockquote className="mt-4 text-base leading-8 text-emerald-50/90 sm:text-lg">
                “{active.quote}”
              </blockquote>

              <figcaption className="mt-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-white">{active.name}</p>
                  <p className="mt-0.5 text-xs font-medium text-emerald-100/60">
                    {active.role}
                  </p>
                </div>

                <div className="flex gap-0.5" aria-label={`${active.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, starIndex) => (
                    <Star
                      key={starIndex}
                      className={`size-4 ${
                        starIndex < active.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-white/25"
                      }`}
                    />
                  ))}
                </div>
              </figcaption>
            </figure>

            <div className="mt-6 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={previous}
                aria-label="Previous testimonial"
                className="flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft className="size-4" />
              </button>

              <div className="flex gap-2" role="tablist" aria-label="Testimonials">
                {TESTIMONIALS.map((testimonial, dotIndex) => (
                  <button
                    key={testimonial.name}
                    type="button"
                    role="tab"
                    aria-selected={dotIndex === index}
                    aria-label={`Testimonial ${dotIndex + 1}`}
                    onClick={() => setIndex(dotIndex)}
                    className={`h-2 rounded-full transition-all ${
                      dotIndex === index ? "w-7 bg-emerald-300" : "w-2 bg-white/25 hover:bg-white/50"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={next}
                aria-label="Next testimonial"
                className="flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
