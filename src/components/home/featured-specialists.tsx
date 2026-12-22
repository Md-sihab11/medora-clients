import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";
import { serverGet } from "@/lib/server-api";
import type { Clinic, Department, Doctor, DoctorReviews } from "@/lib/types";
import {
  DoctorCard,
  DoctorCardSkeleton,
} from "@/components/doctors/doctor-card";
import { SectionHeading } from "@/components/shared/section-heading";

const FEATURED_COUNT = 6;
const DOCTOR_FETCH_LIMIT = 50;

type FeaturedDoctor = {
  doctor: Doctor;
  departmentName?: string;
  rating?: { average: number; count: number };
  clinicName?: string;
  clinicCity?: string;
};

async function loadFeatured(): Promise<FeaturedDoctor[]> {
  const [doctorsResult, departmentsResult, clinicsResult] = await Promise.all([
    serverGet<Doctor[]>(
      `/api/doctors?limit=${DOCTOR_FETCH_LIMIT}&sort=newest`
    ),
    serverGet<Department[]>("/api/departments"),
    serverGet<Clinic[]>("/api/clinics"),
  ]);

  const doctors = doctorsResult.data ?? [];
  const departmentNameById = new Map(
    (departmentsResult.data ?? []).map((department) => [
      department.id,
      department.name,
    ])
  );
  const clinicById = new Map(
    (clinicsResult.data ?? []).map((clinic) => [clinic.id, clinic])
  );

  // Ratings come from a per-doctor endpoint, so resolve them in parallel.
  const ratings = await Promise.all(
    doctors.map((doctor) =>
      serverGet<DoctorReviews>(`/api/reviews/doctor/${doctor.id}`)
    )
  );

  return doctors
    .map((doctor, index) => {
      const clinic = doctor.clinicIds
        .map((clinicId) => clinicById.get(clinicId))
        .find(Boolean);
      return {
        doctor,
        departmentName: departmentNameById.get(doctor.departmentId),
        rating: ratings[index].data?.rating,
        clinicName: clinic?.name,
        clinicCity: clinic?.city,
      };
    })
    .sort((a, b) => {
      const aCount = a.rating?.count ?? 0;
      const bCount = b.rating?.count ?? 0;
      if (aCount === 0 && bCount === 0) return 0;
      if (aCount === 0) return 1;
      if (bCount === 0) return -1;
      return (b.rating?.average ?? 0) - (a.rating?.average ?? 0);
    })
    .slice(0, FEATURED_COUNT);
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Stethoscope className="size-7" />
      </span>
      <h3 className="mt-4 text-lg font-bold text-foreground">
        No verified specialists yet
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        Our clinical team is reviewing the first batch of doctor applications.
        Check back shortly — new specialists are added every day.
      </p>
      <Link
        href="/doctors"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
      >
        Browse all doctors
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}

async function FeaturedSpecialists() {
  const featured = await loadFeatured();

  if (featured.length === 0) {
    return (
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <SectionHeading
          eyebrow="Featured specialists"
          title="Verified doctors, ready when you are"
          description="Every specialist on Medora is credential-checked by our clinical advisory team before going live."
        />
        <div className="mt-10">
          <EmptyState />
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          align="left"
          eyebrow="Featured specialists"
          title="Top-rated doctors this week"
          description="Credential-checked specialists, ranked by real patient feedback from completed consultations."
        />

        <Link
          href="/doctors"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-5 py-2.5 text-sm font-bold text-primary transition hover:bg-primary hover:text-primary-foreground"
        >
          Browse all doctors
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map(({ doctor, departmentName, rating, clinicName, clinicCity }) => (
          <DoctorCard
            key={doctor.id}
            doctor={doctor}
            departmentName={departmentName}
            clinicName={clinicName}
            clinicCity={clinicCity}
            rating={rating}
          />
        ))}
      </div>
    </section>
  );
}

export function FeaturedSpecialistsFallback() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
      <div className="h-10 w-72 rounded-lg bg-muted" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <DoctorCardSkeleton key={index} />
        ))}
      </div>
    </section>
  );
}

export { FeaturedSpecialists };
