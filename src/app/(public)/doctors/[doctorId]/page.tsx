import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  GraduationCap,
  MapPin,
  MessageSquareText,
  SearchX,
  Star,
  Stethoscope,
  Wallet,
} from "lucide-react";
import type { Clinic, Department, Doctor, DoctorReviews } from "@/lib/types";
import { serverGet } from "@/lib/server-api";
import { formatFee } from "@/components/doctors/doctor-card";
import { BookingPanel } from "@/components/doctors/booking-panel";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = {
  title: "Specialist Profile & Booking",
  description:
    "View a verified Medora doctor's real profile, clinics, qualifications and patient reviews.",
};

type ApiReview = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: {
    id: string;
    name: string;
    avatarUrl: string | null;
  } | null;
};

type ApiDoctorReviews = DoctorReviews & { reviews: ApiReview[] };

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatReviewDate(value: string): string {
  return new Date(value).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
}

function StarRow({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={rating + " out of 5 stars"}>
      {[1, 2, 3, 4, 5].map((step) => (
        <Star
          key={step}
          className={
            "size-3.5 " +
            (step <= Math.round(rating)
              ? "fill-amber-500 text-amber-500"
              : "text-muted-foreground/40")
          }
        />
      ))}
    </span>
  );
}

export default async function DoctorProfilePage({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}) {
  const { doctorId } = await params;

  // The current backend has no GET /api/doctors/:id route.
  // Search the public doctor list instead of calling a non-existent endpoint.
  const [doctorResult, departmentResult, clinicResult, reviewResult] =
    await Promise.all([
      serverGet<Doctor[]>("/api/doctors?limit=50"),
      serverGet<Department[]>("/api/departments"),
      serverGet<Clinic[]>("/api/clinics"),
      serverGet<ApiDoctorReviews>("/api/reviews/doctor/" + doctorId),
    ]);

  const doctor = (doctorResult.data ?? []).find((item) => item.id === doctorId);

  if (!doctor) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <EmptyState
          icon={SearchX}
          title="Specialist profile not found"
          description="This doctor is not available in the current Medora directory. Browse the live doctor list to find another specialist."
          action={{ label: "Back to specialists", href: "/doctors" }}
        />
      </section>
    );
  }

  const department = (departmentResult.data ?? []).find(
    (item) => item.id === doctor.departmentId
  );
  const clinics = (clinicResult.data ?? []).filter(
    (clinic) => doctor.clinicIds.includes(clinic.id) && clinic.isActive
  );
  const reviews = reviewResult.data?.reviews ?? [];
  const rating = reviewResult.data?.rating ?? { average: 0, count: 0 };

  return (
    <>
      <section className="border-b border-border bg-[var(--brand-tint)] dark:bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary transition hover:underline"
          >
            <ArrowLeft className="size-4" />
            All specialists
          </Link>

          <article className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="relative h-64 w-full bg-muted sm:h-80">
              {doctor.avatarUrl ? (
                <Image
                  src={doctor.avatarUrl}
                  alt={doctor.name}
                  fill
                  priority
                  unoptimized
                  sizes="100vw"
                  className="object-cover object-center"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-primary/5 text-6xl font-extrabold text-primary">
                  {initials(doctor.name)}
                </div>
              )}
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                  {doctor.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                  <BadgeCheck className="size-4" />
                  Verified doctor
                </span>
              </div>

              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold text-primary">
                <Stethoscope className="size-4" />
                {department?.name ?? "Medical specialist"}
              </p>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {doctor.qualifications.join(" · ")}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-bold text-foreground">
                  <GraduationCap className="size-3.5 text-primary" />
                  {doctor.experienceYears} years experience
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
                  <Wallet className="size-3.5" />
                  {formatFee(doctor.consultationFee)} / visit
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                  <Star className="size-3.5 fill-amber-500 text-amber-500" />
                  {rating.count > 0 ? rating.average.toFixed(1) : "No rating"}
                  {rating.count > 0 ? " (" + rating.count + " reviews)" : ""}
                </span>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="flex items-center gap-2.5 text-lg font-bold text-foreground">
                <Stethoscope className="size-5 text-primary" />
                About the doctor
              </h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground">
                {doctor.bio || "No biography has been added yet."}
              </p>
            </section>

            <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="flex items-center gap-2.5 text-lg font-bold text-foreground">
                <Building2 className="size-5 text-primary" />
                Clinics & chambers
              </h2>

              {clinics.length > 0 ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {clinics.map((clinic) => (
                    <article
                      key={clinic.id}
                      className="rounded-xl border border-border bg-muted/30 p-4"
                    >
                      <h3 className="text-sm font-bold text-foreground">
                        {clinic.name}
                      </h3>
                      <p className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-muted-foreground">
                        <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        {[clinic.address, clinic.city].filter(Boolean).join(", ")}
                      </p>
                      {clinic.phone ? (
                        <a
                          href={"tel:" + clinic.phone}
                          className="mt-3 inline-block text-xs font-bold text-primary hover:underline"
                        >
                          {clinic.phone}
                        </a>
                      ) : null}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  No clinic details are available for this doctor yet.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="flex items-center gap-2.5 text-lg font-bold text-foreground">
                <GraduationCap className="size-5 text-primary" />
                Qualifications & experience
              </h2>
              <div className="mt-4 space-y-3">
                {doctor.qualifications.length > 0 ? (
                  doctor.qualifications.map((qualification) => (
                    <div
                      key={qualification}
                      className="rounded-xl border border-border px-4 py-3 text-sm font-semibold text-foreground"
                    >
                      {qualification}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No qualifications have been added yet.
                  </p>
                )}
                <p className="text-sm text-muted-foreground">
                  {doctor.experienceYears} years of professional experience.
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="flex items-center gap-2.5 text-lg font-bold text-foreground">
                <MessageSquareText className="size-5 text-primary" />
                Patient reviews
              </h2>

              <div className="mt-4 flex items-center gap-3 rounded-xl bg-muted/40 p-4">
                <span className="text-3xl font-extrabold text-foreground">
                  {rating.count > 0 ? rating.average.toFixed(1) : "—"}
                </span>
                <div>
                  <StarRow rating={rating.average} />
                  <p className="mt-1 text-xs text-muted-foreground">
                    {rating.count} real patient reviews
                  </p>
                </div>
              </div>

              {reviews.length > 0 ? (
                <ul className="mt-4 space-y-3">
                  {reviews.map((review) => (
                    <li key={review.id} className="rounded-xl border border-border p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          {review.reviewer?.avatarUrl ? (
                            <Image
                              src={review.reviewer.avatarUrl}
                              alt={review.reviewer.name}
                              width={40}
                              height={40}
                              unoptimized
                              className="size-10 rounded-full object-cover"
                            />
                          ) : (
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                              {initials(review.reviewer?.name ?? "Patient")}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-foreground">
                              {review.reviewer?.name ?? "Medora patient"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatReviewDate(review.createdAt)}
                            </p>
                          </div>
                        </div>
                        <StarRow rating={review.rating} />
                      </div>
                      <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        {review.comment}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  This doctor has no patient reviews yet.
                </p>
              )}
            </section>
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <BookingPanel
              doctorId={doctor.id}
              doctorName={doctor.name}
              consultationFee={doctor.consultationFee}
              clinics={clinics.map((clinic) => ({
                id: clinic.id,
                name: clinic.name,
              }))}
            />
          </div>
        </div>
      </section>
    </>
  );
}
