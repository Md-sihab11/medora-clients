import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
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
  rating?: { average: number; count: number };
};

export function DoctorCard({ doctor, departmentName, rating }: DoctorCardProps) {
  const hasRating = (rating?.count ?? 0) > 0;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5">
      <div className="flex items-start gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-base font-extrabold text-primary">
          {initials(doctor.name)}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-base font-bold text-foreground">
              {doctor.name}
            </h3>
            {doctor.verificationStatus === "APPROVED" ? (
              <BadgeCheck
                className="size-5 shrink-0 text-primary"
                aria-label="Verified specialist"
              />
            ) : null}
          </div>

          {doctor.qualifications.length > 0 ? (
            <p className="mt-1 line-clamp-2 text-xs font-medium text-muted-foreground">
              {doctor.qualifications.join(" · ")}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {departmentName ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
            <Stethoscope className="size-3.5" />
            {departmentName}
          </span>
        ) : null}

        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
          {doctor.experienceYears} yrs exp.
        </span>

        {hasRating ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
            <Star className="size-3.5 fill-amber-500 text-amber-500" />
            {rating!.average.toFixed(1)}
            <span className="font-medium text-amber-500/80">({rating!.count})</span>
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
            New specialist
          </span>
        )}
      </div>

      <p className="mt-4 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground">
        {doctor.bio}
      </p>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
        <span className="flex items-center gap-1.5 text-sm font-bold text-foreground">
          <Wallet className="size-4 text-primary" />
          {formatFee(doctor.consultationFee)}
          <span className="text-xs font-medium text-muted-foreground">/ visit</span>
        </span>

        <Link
          href={`/doctors/${doctor.id}`}
          className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition hover:bg-primary/90"
        >
          View profile
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}

export function DoctorCardSkeleton() {
  return (
    <div className="h-full animate-pulse rounded-2xl border border-border bg-card p-6">
      <div className="flex items-start gap-4">
        <div className="size-14 rounded-2xl bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-2/3 rounded bg-muted" />
          <div className="h-3 w-1/2 rounded bg-muted" />
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <div className="h-6 w-24 rounded-full bg-muted" />
        <div className="h-6 w-20 rounded-full bg-muted" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3 w-full rounded bg-muted" />
        <div className="h-3 w-5/6 rounded bg-muted" />
        <div className="h-3 w-2/3 rounded bg-muted" />
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
        <div className="h-4 w-24 rounded bg-muted" />
        <div className="h-8 w-28 rounded-full bg-muted" />
      </div>
    </div>
  );
}
