import type { Metadata } from "next";
import { SearchX, ShieldCheck } from "lucide-react";
import type { Clinic, Department, Doctor, DoctorReviews } from "@/lib/types";
import { serverGet } from "@/lib/server-api";
import {
  DoctorCard,
  DoctorCardSkeleton,
} from "@/components/doctors/doctor-card";
import { DoctorFilters } from "@/components/doctors/doctor-filters";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = {
  title: "Find a Specialist",
  description:
    "Browse real, verified Medora doctors and filter by specialty, clinic and consultation fee.",
};

type SearchParams = { [key: string]: string | string[] | undefined };

function readParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function buildDoctorQuery(params: SearchParams): string {
  const query = new URLSearchParams();
  query.set("page", "1");
  query.set("limit", "50");

  const q = readParam(params.q).trim();
  const departmentId = readParam(params.departmentId);
  const clinicId = readParam(params.clinicId);
  const fee = readParam(params.fee);
  const sort = readParam(params.sort) || "newest";

  if (q) query.set("q", q);
  if (departmentId) query.set("departmentId", departmentId);
  if (clinicId) query.set("clinicId", clinicId);

  if (fee === "0-500") {
    query.set("minFee", "0");
    query.set("maxFee", "500");
  } else if (fee === "500-1000") {
    query.set("minFee", "500");
    query.set("maxFee", "1000");
  } else if (fee === "1000-2000") {
    query.set("minFee", "1000");
    query.set("maxFee", "2000");
  } else if (fee === "2000-plus") {
    query.set("minFee", "2000");
  }

  if (["newest", "fee-low", "fee-high", "experience"].includes(sort)) {
    query.set("sort", sort);
  }

  return query.toString();
}

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const doctorQuery = buildDoctorQuery(params);

  const [doctorResult, departmentResult, clinicResult] = await Promise.all([
    serverGet<Doctor[]>("/api/doctors?" + doctorQuery),
    serverGet<Department[]>("/api/departments"),
    serverGet<Clinic[]>("/api/clinics"),
  ]);

  const doctors = doctorResult.data ?? [];
  const departments = (departmentResult.data ?? []).filter((item) => item.isActive);
  const clinics = (clinicResult.data ?? []).filter((item) => item.isActive);

  const departmentNames = new Map(
    departments.map((department) => [department.id, department.name])
  );
  const clinicById = new Map(clinics.map((clinic) => [clinic.id, clinic]));

  const reviewResults = await Promise.all(
    doctors.map((doctor) =>
      serverGet<DoctorReviews>("/api/reviews/doctor/" + doctor.id)
    )
  );

  const total = doctorResult.meta?.total ?? doctors.length;

  return (
    <>
      <section className="border-b border-border bg-[var(--brand-tint)] dark:bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card px-4 py-2 text-xs font-bold text-primary">
            <ShieldCheck className="size-3.5" />
            Verified specialists only
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-[var(--brand-ink)] sm:text-5xl dark:text-foreground">
            Find the right specialist
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            Browse doctors registered with Medora. Compare real profile photos,
            qualifications, clinic locations, consultation fees and patient reviews.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <DoctorFilters departments={departments} clinics={clinics} />

        <div className="mb-5 mt-8 flex items-center justify-between gap-3">
          <p className="text-sm font-bold text-foreground">
            {total}{" "}
            <span className="font-medium text-muted-foreground">
              {total === 1 ? "specialist" : "specialists"} found
            </span>
          </p>
          <p className="text-xs font-medium text-muted-foreground">
            Live data from Medora API
          </p>
        </div>

        {doctorResult.error ? (
          <EmptyState
            icon={SearchX}
            title="Doctors could not be loaded"
            description="The Medora API did not return doctor data. Please check the backend connection and try again."
            action={{ label: "Try again", href: "/doctors" }}
          />
        ) : doctors.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No doctors found"
            description="No approved doctors match these filters yet. Try another department, clinic or fee range."
            action={{ label: "Clear filters", href: "/doctors" }}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor, index) => {
              const firstClinic = doctor.clinicIds
                .map((clinicId) => clinicById.get(clinicId))
                .find(Boolean);
              const rating = reviewResults[index].data?.rating;

              return (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  departmentName={departmentNames.get(doctor.departmentId)}
                  clinicName={firstClinic?.name}
                  clinicCity={firstClinic?.city}
                  rating={rating}
                />
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
