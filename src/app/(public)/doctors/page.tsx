import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchX, ShieldCheck } from "lucide-react";
import type { Doctor } from "@/lib/types";
import {
  DoctorCard,
  DoctorCardSkeleton,
} from "@/components/doctors/doctor-card";
import {
  DoctorFilters,
  DoctorFiltersSkeleton,
} from "@/components/doctors/doctor-filters";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = {
  title: "Find a Specialist",
  description:
    "Browse verified specialists across cardiology, neurology, pediatrics, dermatology, orthopedics, gynecology, general medicine and psychiatry — filter by department, consultation mode, fee and rating.",
};

/** A directory doctor plus the extra attributes this design phase filters on. */
type SampleDoctor = Doctor & {
  city: string;
  modes: ("VIDEO" | "IN_PERSON")[];
};

const DEPARTMENTS: { id: string; name: string }[] = [
  { id: "cardiology", name: "Cardiology" },
  { id: "neurology", name: "Neurology" },
  { id: "pediatrics", name: "Pediatrics" },
  { id: "dermatology", name: "Dermatology" },
  { id: "orthopedics", name: "Orthopedics" },
  { id: "gynecology", name: "Gynecology" },
  { id: "general-medicine", name: "General Medicine" },
  { id: "psychiatry", name: "Psychiatry" },
];

/**
 * Phase 1 sample data — no network calls. Phase 2 swaps this for
 * `serverGet("/api/doctors")` with the same shape.
 */
const SAMPLE_DOCTORS: SampleDoctor[] = [
  {
    id: "dr-ahsanul-karim",
    userId: "usr-ahsanul",
    name: "Dr. Ahsanul Karim",
    departmentId: "cardiology",
    departmentName: "Cardiology",
    clinicIds: ["clinic-national-heart", "clinic-popular-dhanmondi"],
    qualifications: ["MBBS", "FCPS (Medicine)", "MD (Cardiology)"],
    experienceYears: 14,
    consultationFee: 1200,
    bio: "Consultant cardiologist at the National Heart Foundation Hospital & Research Institute. Specialises in hypertension, coronary artery disease, heart failure and post-angioplasty follow-up, with a fellowship in interventional cardiology from Mount Elizabeth Hospital, Singapore.",
    verificationStatus: "APPROVED",
    createdAt: "2025-01-14T09:00:00.000Z",
    city: "Dhaka",
    modes: ["VIDEO", "IN_PERSON"],
    rating: 4.9,
    reviewCount: 312,
  },
  {
    id: "dr-nusrat-jahan",
    userId: "usr-nusrat",
    name: "Dr. Nusrat Jahan",
    departmentId: "neurology",
    departmentName: "Neurology",
    clinicIds: ["clinic-square-hospitals"],
    qualifications: ["MBBS", "MD (Neurology)"],
    experienceYears: 11,
    consultationFee: 1000,
    bio: "Neurology consultant at Square Hospitals, Dhaka. Treats migraine, epilepsy, stroke rehabilitation and cervical spondylosis, with a special interest in headache disorders and post-stroke spasticity.",
    verificationStatus: "APPROVED",
    createdAt: "2025-02-03T09:00:00.000Z",
    city: "Dhaka",
    modes: ["VIDEO", "IN_PERSON"],
    rating: 4.8,
    reviewCount: 187,
  },
  {
    id: "dr-rafiqul-islam",
    userId: "usr-rafiqul",
    name: "Dr. Rafiqul Islam",
    departmentId: "pediatrics",
    departmentName: "Pediatrics",
    clinicIds: ["clinic-islamia-pediatric"],
    qualifications: ["MBBS", "DCH", "FCPS (Pediatrics)"],
    experienceYears: 18,
    consultationFee: 700,
    bio: "Senior pediatric consultant in Chattogram caring for newborns, infants and school-age children — routine vaccination, growth monitoring, asthma, dengue management and childhood nutrition.",
    verificationStatus: "APPROVED",
    createdAt: "2025-01-22T09:00:00.000Z",
    city: "Chattogram",
    modes: ["IN_PERSON", "VIDEO"],
    rating: 4.9,
    reviewCount: 421,
  },
  {
    id: "dr-sadia-rahman",
    userId: "usr-sadia",
    name: "Dr. Sadia Rahman",
    departmentId: "dermatology",
    departmentName: "Dermatology",
    clinicIds: ["clinic-labaid-gulshan"],
    qualifications: ["MBBS", "DDV (Dermatology, Venereology & Leprosy)"],
    experienceYears: 9,
    consultationFee: 800,
    bio: "Dermatologist at Labaid Specialised Hospital, Gulshan. Manages acne, eczema, fungal infections, hair fall, urticaria and pigmentary disorders for adults and teenagers.",
    verificationStatus: "APPROVED",
    createdAt: "2025-03-11T09:00:00.000Z",
    city: "Dhaka",
    modes: ["VIDEO", "IN_PERSON"],
    rating: 4.7,
    reviewCount: 256,
  },
  {
    id: "dr-mahmudul-hasan",
    userId: "usr-mahmudul",
    name: "Dr. Mahmudul Hasan",
    departmentId: "orthopedics",
    departmentName: "Orthopedics",
    clinicIds: ["clinic-mount-adora"],
    qualifications: ["MBBS", "MS (Orthopedic Surgery)"],
    experienceYears: 13,
    consultationFee: 900,
    bio: "Orthopedic surgeon practising in Sylhet. Focuses on fracture care, knee and hip osteoarthritis, sports injuries, arthroscopic surgery and post-operative rehabilitation.",
    verificationStatus: "APPROVED",
    createdAt: "2025-02-19T09:00:00.000Z",
    city: "Sylhet",
    modes: ["IN_PERSON", "VIDEO"],
    rating: 4.8,
    reviewCount: 174,
  },
  {
    id: "dr-farhana-akter",
    userId: "usr-farhana",
    name: "Dr. Farhana Akter",
    departmentId: "gynecology",
    departmentName: "Gynecology",
    clinicIds: ["clinic-ibrahim-cardiac"],
    qualifications: ["MBBS", "FCPS (Gynecology & Obstetrics)"],
    experienceYears: 15,
    consultationFee: 950,
    bio: "Gynecology and obstetrics consultant in Dhaka. Covers antenatal care, high-risk pregnancy, menstrual disorders, fibroids, PCOS and family planning — with a gentle, patient-first approach.",
    verificationStatus: "APPROVED",
    createdAt: "2025-01-30T09:00:00.000Z",
    city: "Dhaka",
    modes: ["VIDEO", "IN_PERSON"],
    rating: 4.9,
    reviewCount: 389,
  },
  {
    id: "dr-imran-hossain",
    userId: "usr-imran",
    name: "Dr. Imran Hossain",
    departmentId: "general-medicine",
    departmentName: "General Medicine",
    clinicIds: ["clinic-islamia-gulshan"],
    qualifications: ["MBBS", "FCPS (Medicine)"],
    experienceYears: 7,
    consultationFee: 500,
    bio: "General medicine consultant in Chattogram for everyday health concerns — fever workups, diabetes and hypertension follow-up, typhoid and dengue monitoring, and preventive health checks.",
    verificationStatus: "APPROVED",
    createdAt: "2025-04-06T09:00:00.000Z",
    city: "Chattogram",
    modes: ["VIDEO", "IN_PERSON"],
    rating: 4.6,
    reviewCount: 143,
  },
  {
    id: "dr-tanvir-ahmed",
    userId: "usr-tanvir",
    name: "Dr. Tanvir Ahmed",
    departmentId: "psychiatry",
    departmentName: "Psychiatry",
    clinicIds: ["clinic-square-hospitals"],
    qualifications: ["MBBS", "MD (Psychiatry)"],
    experienceYears: 10,
    consultationFee: 1100,
    bio: "Consultant psychiatrist at Square Hospitals, Dhaka. Helps adults with depression, anxiety, insomnia, OCD and stress-related illness using counselling alongside careful medication planning.",
    verificationStatus: "APPROVED",
    createdAt: "2025-03-25T09:00:00.000Z",
    city: "Dhaka",
    modes: ["VIDEO"],
    rating: 4.8,
    reviewCount: 98,
  },
];

type SearchParams = { [key: string]: string | string[] | undefined };

const FEE_RANGES: Record<string, { label: string; min: number; max: number }> = {
  "0-500": { label: "Under ৳500", min: 0, max: 500 },
  "500-1000": { label: "৳500 – ৳1,000", min: 500, max: 1000 },
  "1000-2000": { label: "৳1,000 – ৳2,000", min: 1000, max: 2000 },
  "2000-plus": { label: "৳2,000 & above", min: 2000, max: Number.POSITIVE_INFINITY },
};

function readParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

const SORT_LABELS: Record<string, string> = {
  rating: "Top rated",
  fee: "Fee: low to high",
  experience: "Most experienced",
};

async function DoctorResults({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const q = readParam(params.q).trim().toLowerCase();
  const departmentId = readParam(params.department);
  const mode = readParam(params.mode);
  const feeKey = readParam(params.fee);
  const sortKey = readParam(params.sort) || "rating";

  const range = FEE_RANGES[feeKey];

  const filtered = SAMPLE_DOCTORS.filter((doctor) => {
    if (departmentId && doctor.departmentId !== departmentId) return false;
    if (mode && !doctor.modes.includes(mode as "VIDEO" | "IN_PERSON")) return false;
    if (range && (doctor.consultationFee < range.min || doctor.consultationFee > range.max)) {
      return false;
    }
    if (q) {
      const haystack = [
        doctor.name,
        doctor.departmentName ?? "",
        doctor.city,
        ...doctor.qualifications,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (sortKey === "fee") return a.consultationFee - b.consultationFee;
    if (sortKey === "experience") return b.experienceYears - a.experienceYears;
    return (b.rating ?? 0) - (a.rating ?? 0);
  });

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold text-foreground">
          {filtered.length}{" "}
          <span className="font-medium text-muted-foreground">
            of {SAMPLE_DOCTORS.length}{" "}
            {filtered.length === 1 ? "specialist" : "specialists"} found
          </span>
        </p>
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Sorted by {SORT_LABELS[sortKey] ?? SORT_LABELS.rating}
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No specialists match your filters"
          description="Try a different department, widen the fee range, or clear the filters to see all verified specialists."
          action={{ label: "Clear all filters", href: "/doctors" }}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doctor) => (
            <DoctorCard
              key={doctor.id}
              doctor={doctor}
              departmentName={doctor.departmentName}
              rating={{ average: doctor.rating ?? 0, count: doctor.reviewCount ?? 0 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div>
      <div className="mb-5 h-5 w-48 animate-pulse rounded bg-muted" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <DoctorCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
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
            Every Medora specialist is credential-checked before publishing.
            Filter by department, consultation mode and fee — then book a video
            call or an in-person chamber visit.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <Suspense fallback={<DoctorFiltersSkeleton />}>
          <DoctorFilters departments={DEPARTMENTS} />
        </Suspense>

        <div className="mt-8">
          <Suspense fallback={<ResultsSkeleton />}>
            <DoctorResults searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
