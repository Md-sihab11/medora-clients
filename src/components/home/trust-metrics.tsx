import {
  BadgeCheck,
  Building2,
  Star,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { serverGet } from "@/lib/server-api";
import type { Clinic, Department, Doctor, DoctorReviews } from "@/lib/types";
import { ReviewCarousel, type PublishedReview } from "@/components/home/review-carousel";

type Metric = {
  value: string;
  label: string;
  icon: LucideIcon;
};

const DEMO_REVIEWS: PublishedReview[] = [
  {
    id: "demo-review-01",
    comment:
      "Finding a specialist feels straightforward. The profile layout makes it easier to understand qualifications and clinic details before taking the next step.",
    rating: 5,
    createdAt: "",
    reviewerName: "Demo visitor 01",
    doctorName: "Example specialist profile",
    isDemo: true,
  },
  {
    id: "demo-review-02",
    comment:
      "Having consultation fees and clinic information together makes comparing available options much clearer.",
    rating: 5,
    createdAt: "",
    reviewerName: "Demo visitor 02",
    doctorName: "Example specialist profile",
    isDemo: true,
  },
  {
    id: "demo-review-03",
    comment:
      "The booking journey is easy to follow. I can browse doctors first and check appointment availability before deciding.",
    rating: 5,
    createdAt: "",
    reviewerName: "Demo visitor 03",
    doctorName: "Example specialist profile",
    isDemo: true,
  },
];

function MetricCard({ metric }: { metric: Metric }) {
  const Icon = metric.icon;
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-center backdrop-blur-sm">
      <span className="flex size-11 items-center justify-center rounded-xl bg-white/10 text-emerald-300"><Icon className="size-4" /></span>
      <p className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{metric.value}</p>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100/70">{metric.label}</p>
    </div>
  );
}

export async function TrustMetrics() {
  const [doctorsResult, departmentsResult, clinicsResult] = await Promise.all([
    serverGet<Doctor[]>("/api/doctors?limit=50"),
    serverGet<Department[]>("/api/departments"),
    serverGet<Clinic[]>("/api/clinics"),
  ]);

  const doctors = doctorsResult.data ?? [];
  const departments = (departmentsResult.data ?? []).filter((item) => item.isActive);
  const clinics = (clinicsResult.data ?? []).filter((item) => item.isActive);

  const reviewResults = await Promise.all(
    doctors.map((doctor) => serverGet<DoctorReviews>(`/api/reviews/doctor/${doctor.id}`))
  );

  let reviewCount = 0;
  let weightedRatingTotal = 0;
  const reviews: PublishedReview[] = [];

  reviewResults.forEach((result, index) => {
    const doctor = doctors[index];
    const rating = result.data?.rating;
    if (rating) {
      reviewCount += rating.count;
      weightedRatingTotal += rating.average * rating.count;
    }
    for (const review of result.data?.reviews ?? []) {
      if (!review.comment.trim()) continue;
      reviews.push({
        id: review.id,
        comment: review.comment,
        rating: review.rating,
        createdAt: review.createdAt,
        reviewerName: review.reviewer?.name ?? "Medora patient",
        doctorName: doctor.name,
      });
    }
  });

  reviews.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const reviewRequestFailed = reviewResults.some((result) => result.error);
  const averageRating =
    !doctorsResult.error && !reviewRequestFailed && reviewCount > 0
      ? (weightedRatingTotal / reviewCount).toFixed(1)
      : "—";
  const doctorCount = doctorsResult.error
    ? null
    : doctorsResult.meta?.total ?? doctors.length;
  const showingDemoReviews = reviews.length === 0;
  const displayedReviews = showingDemoReviews ? DEMO_REVIEWS : reviews.slice(0, 8);

  const metrics: Metric[] = [
    { value: doctorCount === null ? "—" : doctorCount.toLocaleString(), label: "Approved specialists", icon: Stethoscope },
    { value: departmentsResult.error ? "—" : departments.length.toLocaleString(), label: "Active departments", icon: BadgeCheck },
    { value: clinicsResult.error ? "—" : clinics.length.toLocaleString(), label: "Active clinics", icon: Building2 },
    { value: averageRating, label: "Avg. rating (loaded doctors)", icon: Star },
  ];

  return (
    <section className="relative overflow-hidden bg-[var(--brand-deep)] py-16 sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => <MetricCard key={metric.label} metric={metric} />)}
        </div>
        <div className="mt-16">
          <div className="flex flex-col gap-3 text-center">
            <span className="inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
              <span className="h-px w-6 bg-emerald-400/50" aria-hidden="true" />
              {showingDemoReviews ? "Demo testimonials" : "Published patient reviews"}
              <span className="h-px w-6 bg-emerald-400/50" aria-hidden="true" />
            </span>
            <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {showingDemoReviews
                ? "A preview of the Medora care experience"
                : "Feedback from real consultations"}
            </h2>
            {showingDemoReviews ? (
              <p className="mx-auto max-w-xl text-sm leading-6 text-emerald-50/60">
                These are illustrative sample reviews for demonstration only. They are not submitted by real patients.
              </p>
            ) : null}
          </div>
          <ReviewCarousel reviews={displayedReviews} />
        </div>
        {(doctorsResult.error || departmentsResult.error || clinicsResult.error) ? (
          <p className="mt-8 text-center text-xs text-emerald-50/60">Some directory metrics could not be loaded from the backend.</p>
        ) : null}
      </div>
    </section>
  );
}
