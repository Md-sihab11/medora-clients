"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Quote, Star } from "lucide-react";

export type PublishedReview = {
  id: string;
  comment: string;
  rating: number;
  createdAt: string;
  reviewerName: string;
  doctorName: string;
  isDemo?: boolean;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ReviewCarousel({ reviews }: { reviews: PublishedReview[] }) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const count = reviews.length;

  useEffect(() => {
    if (isPaused || count <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % count),
      6000
    );
    return () => window.clearInterval(timer);
  }, [isPaused, count]);

  if (count === 0) return null;

  const active = reviews[index];
  const previous = () => setIndex((current) => (current - 1 + count) % count);
  const next = () => setIndex((current) => (current + 1) % count);

  return (
    <div
      className="mx-auto mt-10 max-w-3xl"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <figure className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.10] to-white/[0.04] p-7 shadow-2xl shadow-black/10 backdrop-blur-sm sm:p-10">
        {active.isDemo ? (
          <span className="mb-5 inline-flex items-center rounded-full border border-amber-200/25 bg-amber-200/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-100">
            Demo sample · Not a real patient review
          </span>
        ) : (
          <Quote className="size-8 text-emerald-300/70" aria-hidden="true" />
        )}
        <blockquote className="mt-2 text-base leading-8 text-emerald-50/90 sm:text-lg">
          “{active.comment}”
        </blockquote>
        <figcaption className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
          <div>
            <p className="text-sm font-bold text-white">{active.reviewerName}</p>
            <p className="mt-1 text-xs font-medium text-emerald-100/60">
              {active.isDemo
                ? "Illustrative feedback for the Medora demo"
                : `Review for ${active.doctorName} · ${formatDate(active.createdAt)}`}
            </p>
          </div>
          <div
            className="flex items-center gap-1"
            aria-label={`${active.rating} out of 5 stars`}
          >
            {Array.from({ length: 5 }).map((_, starIndex) => (
              <Star
                key={starIndex}
                className={`size-4 ${starIndex < active.rating ? "fill-amber-400 text-amber-400" : "text-white/25"}`}
              />
            ))}
          </div>
        </figcaption>
      </figure>

      {count > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={previous}
            aria-label="Previous review"
            className="flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="size-4" />
          </button>
          <div className="flex gap-2" role="tablist" aria-label="Patient reviews">
            {reviews.map((review, dotIndex) => (
              <button
                key={review.id}
                type="button"
                role="tab"
                aria-selected={dotIndex === index}
                aria-label={review.isDemo ? `Demo review ${dotIndex + 1}` : `Review ${dotIndex + 1}`}
                onClick={() => setIndex(dotIndex)}
                className={`h-2 rounded-full transition-all ${dotIndex === index ? "w-7 bg-emerald-300" : "w-2 bg-white/25 hover:bg-white/50"}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            aria-label="Next review"
            className="flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
