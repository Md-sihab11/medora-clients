import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Building2,
  MapPin,
  Phone,
  Stethoscope,
} from "lucide-react";
import { serverGet } from "@/lib/server-api";
import type { Clinic } from "@/lib/types";
import { SafeMediaImage } from "@/components/shared/safe-media-image";

export const metadata: Metadata = {
  title: "Clinics & Partner Centres",
  description:
    "Medora's partner private clinics and diagnostic centres — browse locations, contact details and available specialists.",
};

type ClinicWithImages = Clinic & {
  logoUrl?: string | null;
  coverImageUrl?: string | null;
};

async function ClinicCatalogue() {
  const result = await serverGet<ClinicWithImages[]>("/api/clinics");
  const clinics = (result.data ?? []).filter((clinic) => clinic.isActive);

  if (result.error) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-card p-8 text-center">
        <Building2 className="mx-auto size-8 text-destructive" />
        <h2 className="mt-3 font-bold text-foreground">Clinic records could not be loaded</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The Medora backend could not return the clinic directory. Please refresh and try again.
        </p>
      </div>
    );
  }

  if (clinics.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Building2 className="size-7" />
        </span>
        <h2 className="mt-4 text-lg font-bold text-foreground">
          No partner clinics published yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          The Medora backend currently has no active clinic records. You can
          still browse approved specialists by department.
        </p>
        <Link
          href="/departments"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
        >
          Browse departments
          <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {clinics.map((clinic) => (
        <article
          key={clinic.id}
          className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5"
        >
          <div className="relative -mx-6 -mt-6 mb-5 h-44 overflow-hidden bg-muted">
            <SafeMediaImage
              src={clinic.coverImageUrl || clinic.logoUrl}
              alt={clinic.name}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-contain p-2"
              fallback={<div className="flex h-full items-center justify-center bg-primary/5 text-primary"><Building2 className="size-14" /></div>}
            />
          </div>
          <div className="flex items-start gap-3">
            <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
              <SafeMediaImage
                src={clinic.logoUrl}
                alt={clinic.name + " logo"}
                sizes="48px"
                className="object-contain p-1"
                fallback={<span className="flex h-full items-center justify-center text-primary"><Building2 className="size-6" /></span>}
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-foreground">
                {clinic.name}
              </h2>
              {clinic.city ? (
                <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <MapPin className="size-3.5" />
                  {clinic.city}
                </p>
              ) : null}
            </div>
          </div>

          {clinic.description ? (
            <p className="mt-4 flex-1 text-sm leading-6 text-muted-foreground">
              {clinic.description}
            </p>
          ) : <div className="flex-1" />}

          {clinic.address ? (
            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              {clinic.address}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
            {clinic.phone ? (
              <a
                href={"tel:" + clinic.phone}
                className="flex items-center gap-1.5 text-xs font-bold text-foreground transition hover:text-primary"
              >
                <Phone className="size-3.5 text-primary" />
                {clinic.phone}
              </a>
            ) : (
              <span className="text-xs text-muted-foreground">
                Phone not provided
              </span>
            )}
            <div className="flex items-center gap-2">
              <Link
                href={"/clinics/" + clinic.id}
                className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-2 text-xs font-bold text-foreground transition hover:border-primary/40 hover:text-primary"
              >
                Details
              </Link>
              <Link
                href={"/doctors?clinicId=" + clinic.id}
                className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition hover:bg-primary/90"
              >
                <Stethoscope className="size-3.5" />
                Specialists
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function ClinicCatalogueFallback() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-64 animate-pulse rounded-2xl border border-border bg-card"
        />
      ))}
    </div>
  );
}

export default function ClinicsPage() {
  return (
    <>
      <section className="border-b border-border bg-[var(--brand-tint)] dark:bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card px-4 py-2 text-xs font-bold text-primary">
            Partner network
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-[var(--brand-ink)] sm:text-5xl dark:text-foreground">
            Clinics & diagnostic centres
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            Browse active clinics currently published in Medora. Open a clinic
            to filter the live specialist directory by its location.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <Suspense fallback={<ClinicCatalogueFallback />}>
          <ClinicCatalogue />
        </Suspense>
      </section>
    </>
  );
}
