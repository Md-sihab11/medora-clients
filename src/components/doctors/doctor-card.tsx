import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  MapPin,
  Star,
  Stethoscope,
  Wallet,
} from "lucide-react";
import type { Doctor } from "@/lib/types";

export function formatFee(fee: number): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(fee);
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

type DoctorCardProps = {
  doctor: Doctor;
  departmentName?: string;
  clinicName?: string;
  clinicCity?: string;
  rating?: { average: number; count: number };
};

export function DoctorCard({
  doctor,
  departmentName,
  clinicName,
  clinicCity,
  rating,
}: DoctorCardProps) {
  const hasRating = (rating?.count ?? 0) > 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5">
      <div className="relative h-56 w-full overflow-hidden bg-muted">
        {doctor.avatarUrl ? (
          <Image
            src={doctor.avatarUrl}
            alt={doctor.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-center transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-primary/5 text-4xl font-extrabold text-primary">
            {initials(doctor.name)}
          </div>
        )}
        {doctor.verificationStatus === "APPROVED" ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-1.5 text-xs font-bold text-primary shadow-sm">
            <BadgeCheck className="size-4" />
            Verified
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {clinicName || clinicCity ? (
          <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <MapPin className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">
              {[clinicName, clinicCity].filter(Boolean).join(" · ")}
            </span>
          </p>
        ) : null}

        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 text-lg font-bold text-foreground">
            {doctor.name}
          </h3>
          <span className="shrink-0 text-right">
            <span className="block text-sm font-extrabold text-primary">
              {formatFee(doctor.consultationFee)}
            </span>
            <span className="text-[11px] text-muted-foreground">per visit</span>
          </span>
        </div>

        <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
          {doctor.qualifications.join(" · ")}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {departmentName ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              <Stethoscope className="size-3.5" />
              {departmentName}
            </span>
          ) : null}
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
            {doctor.experienceYears} years experience
          </span>
          {hasRating ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
              <Star className="size-3.5 fill-amber-500 text-amber-500" />
              {rating!.average.toFixed(1)} ({rating!.count})
            </span>
          ) : (
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
              No reviews yet
            </span>
          )}
        </div>

        <p className="mt-4 line-clamp-2 flex-1 text-sm leading-6 text-muted-foreground">
          {doctor.bio}
        </p>

        <Link
          href={"/doctors/" + doctor.id}
          className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
        >
          View profile
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}

export function DoctorCardSkeleton() {
  return (
    <div className="h-full animate-pulse overflow-hidden rounded-2xl border border-border bg-card">
      <div className="h-56 bg-muted" />
      <div className="space-y-4 p-5">
        <div className="h-3 w-2/3 rounded bg-muted" />
        <div className="h-5 w-3/4 rounded bg-muted" />
        <div className="h-3 w-1/2 rounded bg-muted" />
        <div className="flex gap-2">
          <div className="h-6 w-24 rounded-full bg-muted" />
          <div className="h-6 w-20 rounded-full bg-muted" />
        </div>
        <div className="h-11 rounded-xl bg-muted" />
      </div>
    </div>
  );
}
