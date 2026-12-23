"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Doctor } from "@/lib/types";
import { DoctorCard } from "@/components/doctors/doctor-card";

export type FeaturedSpecialistCard = {
  doctor: Doctor;
  departmentName?: string;
  rating?: { average: number; count: number };
  clinicName?: string;
  clinicCity?: string;
};

export function FeaturedSpecialistsCarousel({
  specialists,
}: {
  specialists: FeaturedSpecialistCard[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  function move(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.querySelector<HTMLElement>("[data-specialist-card]");
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 24;
    const cardWidth = firstCard?.getBoundingClientRect().width ?? track.clientWidth;
    const visibleCards = Math.max(1, Math.round(track.clientWidth / (cardWidth + gap)));

    track.scrollBy({
      left: (cardWidth + gap) * visibleCards * direction,
      behavior: "smooth",
    });
  }

  return (
    <div className="mt-8">
      <div className="mb-4 flex items-center justify-end gap-2">
        <button
          type="button"
          aria-label="Previous specialists"
          onClick={() => move(-1)}
          className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-primary/40 hover:text-primary"
        >
          <ArrowLeft className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Next specialists"
          onClick={() => move(1)}
          className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-primary/40 hover:text-primary"
        >
          <ArrowRight className="size-4" />
        </button>
      </div>

      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {specialists.map(({ doctor, departmentName, rating, clinicName, clinicCity }) => (
          <div
            key={doctor.id}
            data-specialist-card
            className="min-w-0 basis-[88%] shrink-0 snap-start sm:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)]"
          >
            <DoctorCard
              doctor={doctor}
              departmentName={departmentName}
              clinicName={clinicName}
              clinicCity={clinicCity}
              rating={rating}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
