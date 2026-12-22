import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Stethoscope } from "lucide-react";
import type { Clinic, Department, Doctor } from "@/lib/types";
import { serverGet } from "@/lib/server-api";
import { SafeMediaImage } from "@/components/shared/safe-media-image";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = {
  title: "Department Details",
  description: "Explore a Medora medical department and its approved specialists.",
};

export default async function DepartmentDetailsPage({
  params,
}: {
  params: Promise<{ departmentId: string }>;
}) {
  const { departmentId } = await params;
  const [departmentResult, doctorResult, clinicResult] = await Promise.all([
    serverGet<Department[]>("/api/departments"),
    serverGet<Doctor[]>("/api/doctors?departmentId=" + departmentId + "&limit=50"),
    serverGet<Clinic[]>("/api/clinics"),
  ]);

  const department = (departmentResult.data ?? []).find(
    (item) => item.id === departmentId && item.isActive
  );

  if (!department) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <EmptyState
          icon={Stethoscope}
          title="Department not found"
          description="This department is not available in the current Medora directory."
          action={{ label: "Browse departments", href: "/departments" }}
        />
      </section>
    );
  }

  const doctors = doctorResult.data ?? [];
  const clinics = clinicResult.data ?? [];
  const clinicById = new Map(clinics.map((clinic) => [clinic.id, clinic]));

  return (
    <>
      <section className="border-b border-border bg-[var(--brand-tint)] dark:bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
          <Link href="/departments" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
            <ArrowLeft className="size-4" /> All departments
          </Link>

          <article className="mt-5 grid overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:grid-cols-[1.1fr_1fr]">
            <div className="relative min-h-[260px] bg-muted sm:min-h-[360px] lg:min-h-[470px]">
              <SafeMediaImage
                src={department.imageUrl}
                alt={department.name}
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-contain p-3"
                fallback={
                  <div className="flex h-full min-h-[260px] items-center justify-center bg-primary/5 text-primary sm:min-h-[360px]">
                    <Stethoscope className="size-20" strokeWidth={1.3} />
                  </div>
                }
              />
            </div>

            <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Clinical department</span>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{department.name}</h1>
              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground">
                {department.description || "Explore approved specialists listed under this Medora department."}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
                  {doctors.length} {doctors.length === 1 ? "specialist" : "specialists"} listed
                </span>
                <Link href={"/doctors?departmentId=" + department.id} className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90">
                  Browse specialists <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Approved doctors</p>
            <h2 className="mt-1 text-2xl font-extrabold text-foreground">Specialists in {department.name}</h2>
          </div>
          <Link href="/ai-assistant" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
            Ask AI assistant <ArrowRight className="size-4" />
          </Link>
        </div>

        {doctorResult.error ? (
          <p className="rounded-2xl border border-destructive/30 bg-card p-6 text-sm text-muted-foreground">
            Specialist information could not be loaded. Please try again later.
          </p>
        ) : doctors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <Stethoscope className="mx-auto size-8 text-primary" />
            <h3 className="mt-3 font-bold text-foreground">No specialists listed yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">There are currently no approved doctor profiles in this department.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => {
              const clinic = doctor.clinicIds.map((id) => clinicById.get(id)).find(Boolean);
              return (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  departmentName={department.name}
                  clinicName={clinic?.name}
                  clinicCity={clinic?.city}
                />
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
