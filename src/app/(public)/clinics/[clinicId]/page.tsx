import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  MapPin,
  Phone,
  Stethoscope,
} from "lucide-react";
import type { Clinic, Department, Doctor } from "@/lib/types";
import { serverGet } from "@/lib/server-api";
import { EmptyState } from "@/components/shared/empty-state";
import { SafeMediaImage } from "@/components/shared/safe-media-image";

export const metadata: Metadata = {
  title: "Clinic Details",
  description: "View Medora clinic information and specialists associated with the clinic.",
};

function initials(name: string) {
  return name.split(" ").filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}

function formatFee(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function ClinicDetailsPage({
  params,
}: {
  params: Promise<{ clinicId: string }>;
}) {
  const { clinicId } = await params;
  const [clinicResult, doctorResult, departmentResult] = await Promise.all([
    serverGet<Clinic[]>("/api/clinics"),
    serverGet<Doctor[]>("/api/doctors?clinicId=" + clinicId + "&limit=50"),
    serverGet<Department[]>("/api/departments"),
  ]);

  const clinic = (clinicResult.data ?? []).find((item) => item.id === clinicId && item.isActive);

  if (!clinic) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <EmptyState
          icon={Building2}
          title="Clinic not found"
          description="This clinic is not available in the current Medora directory."
          action={{ label: "Browse clinics", href: "/clinics" }}
        />
      </section>
    );
  }

  const doctors = doctorResult.data ?? [];
  const departments = departmentResult.data ?? [];
  const departmentNames = new Map(departments.map((department) => [department.id, department.name]));

  return (
    <>
      <section className="border-b border-border bg-[var(--brand-tint)] dark:bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
          <Link href="/clinics" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
            <ArrowLeft className="size-4" /> All clinics
          </Link>

          <article className="mt-5 grid overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:grid-cols-[1.1fr_1fr]">
            <div className="relative min-h-[260px] bg-muted sm:min-h-[360px] lg:min-h-[490px]">
              <SafeMediaImage
                src={clinic.coverImageUrl || clinic.logoUrl}
                alt={clinic.name}
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-contain p-3"
                fallback={
                  <div className="flex h-full min-h-[260px] items-center justify-center bg-primary/5 text-primary sm:min-h-[360px]">
                    <Building2 className="size-20" strokeWidth={1.3} />
                  </div>
                }
              />
            </div>

            <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
              <div className="flex items-start gap-4">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl border border-border bg-muted">
                  <SafeMediaImage
                    src={clinic.logoUrl}
                    alt={clinic.name + " logo"}
                    sizes="64px"
                    className="object-contain p-1"
                    fallback={<span className="flex h-full items-center justify-center text-primary"><Building2 className="size-8" /></span>}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">Medora clinic</span>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{clinic.name}</h1>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <p className="flex items-start gap-2 text-sm leading-6 text-muted-foreground">
                  <MapPin className="mt-1 size-4 shrink-0 text-primary" />
                  <span>{[clinic.address, clinic.city].filter(Boolean).join(", ")}</span>
                </p>
                {clinic.phone ? (
                  <a href={"tel:" + clinic.phone} className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">
                    <Phone className="size-4" /> {clinic.phone}
                  </a>
                ) : null}
              </div>

              {clinic.description ? (
                <p className="mt-6 whitespace-pre-line text-sm leading-7 text-muted-foreground">{clinic.description}</p>
              ) : (
                <p className="mt-6 text-sm leading-7 text-muted-foreground">Clinic information is provided by the Medora directory.</p>
              )}

              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={"/doctors?clinicId=" + clinic.id} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-primary/90">
                  Find specialists <ArrowRight className="size-4" />
                </Link>
                <Link href="/ai-assistant" className="inline-flex h-11 items-center rounded-full border border-border px-5 text-sm font-bold text-foreground hover:border-primary/40 hover:text-primary">
                  Ask Medora assistant
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Clinic directory</p>
            <h2 className="mt-1 text-2xl font-extrabold text-foreground">Specialists at this clinic</h2>
          </div>
          <p className="text-sm text-muted-foreground">{doctors.length} {doctors.length === 1 ? "specialist" : "specialists"} found</p>
        </div>

        {doctorResult.error ? (
          <div className="rounded-2xl border border-destructive/30 bg-card p-6 text-sm text-muted-foreground">Specialist information could not be loaded. Please try again later.</div>
        ) : doctors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <Stethoscope className="mx-auto size-8 text-primary" />
            <h3 className="mt-3 font-bold text-foreground">No specialists listed yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">Medora has no approved doctors associated with this clinic yet.</p>
            <Link href="/doctors" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">Browse all doctors <ArrowRight className="size-4" /></Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <Link key={doctor.id} href={"/doctors/" + doctor.id} className="group rounded-2xl border border-border bg-card p-4 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                    <SafeMediaImage
                      src={doctor.avatarUrl}
                      alt={doctor.name}
                      sizes="64px"
                      className="object-contain p-1"
                      fallback={<span className="flex h-full items-center justify-center text-sm font-extrabold text-primary">{initials(doctor.name)}</span>}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-foreground group-hover:text-primary">{doctor.name}</h3>
                    <p className="mt-1 text-xs font-semibold text-primary">{departmentNames.get(doctor.departmentId) ?? "Specialist"}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{doctor.experienceYears} years experience</p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 text-xs leading-5 text-muted-foreground">{doctor.qualifications.join(" · ")}</p>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                  <span className="text-sm font-extrabold text-primary">{formatFee(doctor.consultationFee)}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">View profile <ArrowUpRight className="size-3.5" /></span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
