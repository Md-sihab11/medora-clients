"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Doctor } from "@/lib/types";
import { DoctorCardImage } from "@/components/doctors/doctor-card-image";
import { formatFee } from "@/components/doctors/doctor-card";

export type FeaturedSpecialistCard = {
  doctor: Doctor;
  departmentName?: string;
  rating?: { average: number; count: number };
  clinicName?: string;
  clinicCity?: string;
};

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function FeaturedSpecialistsCarousel({
  specialists,
}: {
  specialists: FeaturedSpecialistCard[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  function move(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;

    const card = track.querySelector<HTMLElement>("[data-specialist-card]");
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 16;
    const distance = (card?.getBoundingClientRect().width ?? track.clientWidth / 4) + gap;

    // Keep four cards visible on desktop and advance by the two queued cards.
    track.scrollBy({ left: distance * 2 * direction, behavior: "smooth" });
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
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {specialists.map(({ doctor, departmentName, rating, clinicName, clinicCity }) => (
          <article
            key={doctor.id}
            data-specialist-card
            className="flex min-w-0 basis-[88%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg sm:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)] xl:basis-[calc((100%-3rem)/4)]"
          >
            <Link href={"/doctors/" + doctor.id} className="group flex h-full flex-col">
              <div className="relative h-36 overflow-hidden bg-muted sm:h-40">
                <DoctorCardImage
                  src={doctor.avatarUrl}
                  alt={doctor.name}
                  fallbackText={initials(doctor.name)}
                />
              </div>
              <div className="flex flex-1 flex-col p-3">
                <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-foreground group-hover:text-primary">
                  {doctor.name}
                </h3>
                <p className="mt-1 line-clamp-1 text-xs font-semibold text-primary">
                  {departmentName ?? "Specialist"}
                </p>
                <p className="mt-2 line-clamp-1 text-[11px] text-muted-foreground">
                  {clinicName ? [clinicName, clinicCity].filter(Boolean).join(" · ") : clinicCity ?? "Clinic details"}
                </p>
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="text-xs font-extrabold text-primary">{formatFee(doctor.consultationFee)}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {rating?.count ? `${rating.average.toFixed(1)} ★` : `${doctor.experienceYears} yrs`}
                  </span>
                </div>
                <span className="mt-2 text-[11px] font-bold text-primary">View profile →</span>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
