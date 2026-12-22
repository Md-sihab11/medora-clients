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
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" });
}

export function ReviewCarousel({ reviews }: { reviews: PublishedReview[] }) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const count = reviews.length;

  useEffect(() => {
    if (isPaused || count <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % count), 6000);
    return () => window.clearInterval(timer);
  }, [isPaused, count]);

  if (count === 0) {
    return (
      <div className="mx-auto mt-10 max-w-3xl rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-sm text-emerald-50/70">
        No published patient reviews are available yet.
      </div>
    );
  }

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
      <figure className="rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur-sm sm:p-9">
        <Quote className="size-8 text-emerald-300/70" aria-hidden="true" />
        <blockquote className="mt-4 text-base leading-8 text-emerald-50/90 sm:text-lg">“{active.comment}”</blockquote>
        <figcaption className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-white">{active.reviewerName}</p>
            <p className="mt-0.5 text-xs font-medium text-emerald-100/60">Review for {active.doctorName} · {formatDate(active.createdAt)}</p>
          </div>
          <div className="flex items-center gap-1" aria-label={`${active.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, starIndex) => <Star key={starIndex} className={`size-4 ${starIndex < active.rating ? "fill-amber-400 text-amber-400" : "text-white/25"}`} />)}
          </div>
        </figcaption>
      </figure>
      {count > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button type="button" onClick={previous} aria-label="Previous review" className="flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10 hover:text-white"><ArrowLeft className="size-4" /></button>
          <div className="flex gap-2" role="tablist" aria-label="Patient reviews">
            {reviews.map((review, dotIndex) => <button key={review.id} type="button" role="tab" aria-selected={dotIndex === index} aria-label={`Review ${dotIndex + 1}`} onClick={() => setIndex(dotIndex)} className={`h-2 rounded-full transition-all ${dotIndex === index ? "w-7 bg-emerald-300" : "w-2 bg-white/25 hover:bg-white/50"}`} />)}
          </div>
          <button type="button" onClick={next} aria-label="Next review" className="flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10 hover:text-white"><ArrowRight className="size-4" /></button>
        </div>
      ) : null}
    </div>
  );
}
