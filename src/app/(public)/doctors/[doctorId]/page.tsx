import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Building2,
  CalendarDays,
  Clock,
  GraduationCap,
  MapPin,
  MessageSquareText,
  SearchX,
  Star,
  Stethoscope,
  Video,
  Wallet,
} from "lucide-react";
import type { Doctor } from "@/lib/types";
import { formatFee } from "@/components/doctors/doctor-card";
import { BookingPanel } from "@/components/doctors/booking-panel";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";

export const metadata: Metadata = {
  title: "Specialist Profile & Booking",
  description:
    "Review a verified Medora specialist — qualifications, chambers, experience, weekly availability and patient reports — then book a video or in-person consultation.",
};

/* ------------------------------------------------------------------ */
/* Sample data (phase 1 — no API calls)                                */
/* ------------------------------------------------------------------ */

type SampleDoctor = Doctor & {
  city: string;
  modes: ("VIDEO" | "IN_PERSON")[];
};

type AvailabilitySlot = { day: string; time: string; mode: string };
type ClinicSlot = { name: string; address: string; schedule: string };
type ExperienceEntry = { role: string; place: string; period: string };
type EducationEntry = { degree: string; institution: string; year: string };
type ReviewEntry = {
  id: string;
  patient: string;
  rating: number;
  date: string;
  comment: string;
};

type DoctorProfile = {
  doctorId: string;
  about: string;
  clinics: ClinicSlot[];
  experience: ExperienceEntry[];
  education: EducationEntry[];
  availability: AvailabilitySlot[];
  reviews: ReviewEntry[];
  rating: { average: number; count: number };
};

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
    bio: "Consultant cardiologist at the National Heart Foundation Hospital & Research Institute.",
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
    bio: "Neurology consultant at Square Hospitals, Dhaka — migraine, epilepsy and stroke rehabilitation.",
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
    bio: "Senior pediatric consultant in Chattogram — newborns, vaccination and childhood asthma.",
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
    bio: "Dermatologist at Labaid Specialised Hospital, Gulshan — acne, eczema and hair disorders.",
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
    bio: "Orthopedic surgeon in Sylhet — fracture care, osteoarthritis and sports injuries.",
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
    bio: "Gynecology and obstetrics consultant in Dhaka — antenatal care, PCOS and high-risk pregnancy.",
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
    bio: "General medicine consultant in Chattogram — fever workups, diabetes and hypertension follow-up.",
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
    bio: "Consultant psychiatrist at Square Hospitals, Dhaka — depression, anxiety and insomnia.",
    verificationStatus: "APPROVED",
    createdAt: "2025-03-25T09:00:00.000Z",
    city: "Dhaka",
    modes: ["VIDEO"],
    rating: 4.8,
    reviewCount: 98,
  },
];

/** Fully fleshed-out profile for the featured sample specialist. */
const SAMPLE_PROFILE: DoctorProfile = {
  doctorId: "dr-ahsanul-karim",
  about:
    "Dr. Ahsanul Karim is a consultant cardiologist at the National Heart Foundation Hospital & Research Institute in Dhaka. He completed his MBBS from Rajshahi Medical College, FCPS in Medicine, and MD in Cardiology from Bangabandhu Sheikh Mujib Medical University, followed by a fellowship in interventional cardiology at Mount Elizabeth Hospital, Singapore.\n\nHe sees patients for hypertension, coronary artery disease, heart failure, valvular disease and post-angioplasty follow-up. His chambers are popular for unhurried consultations — he walks patients through reports in Bangla, explains medication changes clearly, and coordinates directly with the cath-lab team when an angiogram is needed.",
  clinics: [
    {
      name: "National Heart Foundation Hospital & Research Institute",
      address: "120 Kazi Nazrul Islam Avenue, Agargaon, Dhaka 1207",
      schedule: "Sat – Wed · 5:00 PM – 9:00 PM",
    },
    {
      name: "Popular Diagnostic Centre, Dhanmondi",
      address: "House 42, Road 9/A, Dhanmondi, Dhaka 1205",
      schedule: "Friday · 10:00 AM – 2:00 PM",
    },
    {
      name: "Medora Virtual Clinic (Video)",
      address: "Online — available across Bangladesh",
      schedule: "Sun, Tue & Thu · 8:00 PM – 10:00 PM",
    },
  ],
  experience: [
    {
      role: "Senior Consultant, Interventional Cardiology",
      place: "National Heart Foundation Hospital & Research Institute, Dhaka",
      period: "2019 – Present",
    },
    {
      role: "Consultant, Cardiology",
      place: "Bangabandhu Sheikh Mujib Medical University Hospital",
      period: "2015 – 2019",
    },
    {
      role: "Registrar, Cardiology",
      place: "Bangladesh Heart Hospital, Dhaka",
      period: "2012 – 2015",
    },
    {
      role: "House Officer & Medical Officer",
      place: "Rajshahi Medical College Hospital",
      period: "2007 – 2012",
    },
  ],
  education: [
    {
      degree: "Fellowship — Interventional Cardiology",
      institution: "Mount Elizabeth Hospital, Singapore",
      year: "2018",
    },
    {
      degree: "MD (Cardiology)",
      institution: "Bangabandhu Sheikh Mujib Medical University",
      year: "2015",
    },
    {
      degree: "FCPS (Medicine)",
      institution: "Bangladesh College of Physicians & Surgeons",
      year: "2012",
    },
    { degree: "MBBS", institution: "Rajshahi Medical College", year: "2006" },
  ],
  availability: [
    { day: "Sunday", time: "5:00 PM – 9:00 PM", mode: "In person + Video" },
    { day: "Monday", time: "5:00 PM – 9:00 PM", mode: "In person" },
    { day: "Tuesday", time: "8:00 PM – 10:00 PM", mode: "Video only" },
    { day: "Wednesday", time: "5:00 PM – 9:00 PM", mode: "In person + Video" },
    { day: "Thursday", time: "5:00 PM – 8:00 PM", mode: "In person" },
    { day: "Saturday", time: "10:00 AM – 1:00 PM", mode: "Video only" },
  ],
  reviews: [
    {
      id: "rev-1",
      patient: "Nusrat Jahan",
      rating: 5,
      date: "12 November 2026",
      comment:
        "Dr. Karim explained my father's angiogram results in simple Bangla and never rushed us. The video follow-up saved a whole trip to Dhaka.",
    },
    {
      id: "rev-2",
      patient: "Md. Kamrul Hasan",
      rating: 5,
      date: "28 October 2026",
      comment:
        "I have been seeing him for hypertension for two years. He always reviews the blood work before changing any medicine and answers WhatsApp queries through the clinic.",
    },
    {
      id: "rev-3",
      patient: "Farhana Akter",
      rating: 4,
      date: "3 October 2026",
      comment:
        "Very knowledgeable and calm. The chamber was busy so we waited about 20 minutes, but the consultation itself was thorough and worth it.",
    },
  ],
  rating: { average: 4.9, count: 312 },
};

/* --- Shared fallback content for the other directory specialists --- */

const SHARED_REVIEWS: ReviewEntry[] = [
  {
    id: "rev-a",
    patient: "Rafiqul Miah",
    rating: 5,
    date: "18 November 2026",
    comment:
      "Straightforward consultation — the doctor listened carefully, checked my reports and explained the plan without rushing. Booking through Medora was smooth.",
  },
  {
    id: "rev-b",
    patient: "Sabina Yasmin",
    rating: 4,
    date: "5 November 2026",
    comment:
      "Punctual and polite. Got a video call slot the same evening and the prescription was sent to the app immediately afterwards.",
  },
];

const SHARED_AVAILABILITY: AvailabilitySlot[] = [
  { day: "Sunday", time: "4:00 PM – 8:00 PM", mode: "In person + Video" },
  { day: "Monday", time: "10:00 AM – 1:00 PM", mode: "In person" },
  { day: "Tuesday", time: "5:00 PM – 9:00 PM", mode: "In person + Video" },
  { day: "Thursday", time: "5:00 PM – 8:00 PM", mode: "In person" },
];

const FALLBACK_INSTITUTIONS = [
  "Dhaka Medical College",
  "Bangabandhu Sheikh Mujib Medical University",
  "Bangladesh College of Physicians & Surgeons",
];

function clinicsFor(city: string): ClinicSlot[] {
  return [
    {
      name: `${city} Medical College Hospital`,
      address: `Chamber 4, Outpatient Department, ${city}`,
      schedule: "Sun – Wed · 4:00 PM – 8:00 PM",
    },
    {
      name: "Medora Virtual Clinic (Video)",
      address: `Online — available in and around ${city}`,
      schedule: "Tue & Thu · 7:00 PM – 9:00 PM",
    },
  ];
}

function buildFallbackProfile(doctor: SampleDoctor): DoctorProfile {
  const currentYear = 2026;
  const careerStart = currentYear - doctor.experienceYears;
  const recentStart = Math.max(careerStart, currentYear - 6);

  return {
    doctorId: doctor.id,
    about: doctor.bio,
    clinics: clinicsFor(doctor.city),
    experience: [
      {
        role: `Senior Consultant, ${doctor.departmentName}`,
        place: `${doctor.city} Medical College & Hospital`,
        period: `${recentStart} – Present`,
      },
      {
        role: `Consultant, ${doctor.departmentName}`,
        place: `City Hospital Limited, ${doctor.city}`,
        period: `${careerStart} – ${recentStart}`,
      },
      {
        role: "Medical Officer (MBBS)",
        place: `${doctor.city} General Hospital`,
        period: `${careerStart - 3} – ${careerStart}`,
      },
    ],
    education: doctor.qualifications.map((degree, index) => ({
      degree,
      institution: FALLBACK_INSTITUTIONS[index % FALLBACK_INSTITUTIONS.length],
      year: String(Math.min(careerStart + index * 4, currentYear - 1)),
    })),
    availability: SHARED_AVAILABILITY,
    reviews: SHARED_REVIEWS,
    rating: {
      average: doctor.rating ?? 0,
      count: doctor.reviewCount ?? 0,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function SectionCard({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Stethoscope;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <h2 className="flex items-center gap-2.5 text-lg font-bold text-foreground">
        <Icon className="size-5 text-primary" aria-hidden="true" />
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function StarRow({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((step) => (
        <Star
          key={step}
          className={`size-3.5 ${
            step <= Math.round(rating)
              ? "fill-amber-500 text-amber-500"
              : "text-muted-foreground/40"
          }`}
        />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default async function DoctorProfilePage({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}) {
  const { doctorId } = await params;
  const doctor = SAMPLE_DOCTORS.find((entry) => entry.id === doctorId);

  if (!doctor) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <EmptyState
          icon={SearchX}
          title="Specialist profile not found"
          description="This profile may have been removed or the link is out of date. Browse the specialist directory to find a verified doctor."
          action={{ label: "Back to specialists", href: "/doctors" }}
        />
      </section>
    );
  }

  const profile =
    doctor.id === SAMPLE_PROFILE.doctorId
      ? SAMPLE_PROFILE
      : buildFallbackProfile(doctor);

  const modes: { label: string; icon: typeof Video }[] = [
    ...(doctor.modes.includes("VIDEO")
      ? [{ label: "Video consultation", icon: Video }]
      : []),
    ...(doctor.modes.includes("IN_PERSON")
      ? [{ label: "In-person chamber", icon: Building2 }]
      : []),
  ];

  return (
    <>
      {/* Breadcrumb + header card */}
      <section className="border-b border-border bg-[var(--brand-tint)] dark:bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary transition hover:underline"
          >
            <ArrowLeft className="size-4" />
            All specialists
          </Link>

          <article className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <span className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-extrabold text-primary">
                {initials(doctor.name)}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                    {doctor.name}
                  </h1>
                  <StatusBadge status={doctor.verificationStatus} />
                </div>

                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-primary">
                  <Stethoscope className="size-4" aria-hidden="true" />
                  {doctor.departmentName}
                  <span className="font-medium text-muted-foreground">·</span>
                  <span className="flex items-center gap-1 font-medium text-muted-foreground">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {doctor.city}
                  </span>
                </p>

                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  {doctor.qualifications.join(" · ")}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                    <Star className="size-3.5 fill-amber-500 text-amber-500" />
                    {profile.rating.average.toFixed(1)}
                    <span className="font-medium text-amber-500/80">
                      ({profile.rating.count} reviews)
                    </span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
                    <Briefcase className="size-3.5" aria-hidden="true" />
                    {doctor.experienceYears} years experience
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                    <Wallet className="size-3.5" aria-hidden="true" />
                    {formatFee(doctor.consultationFee)} / visit
                  </span>

                  {modes.map((entry) => {
                    const Icon = entry.icon;
                    return (
                      <span
                        key={entry.label}
                        className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground"
                      >
                        <Icon className="size-3.5" aria-hidden="true" />
                        {entry.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Body: main column + sticky booking sidebar */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            <SectionCard icon={BookOpen} title="About">
              <div className="space-y-3">
                {profile.about.split("\n\n").map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 24)}
                    className="text-sm leading-7 text-muted-foreground"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </SectionCard>

            <SectionCard icon={Building2} title="Clinics & chambers">
              <ul className="space-y-3">
                {profile.clinics.map((clinic) => (
                  <li
                    key={clinic.name}
                    className="rounded-xl border border-border bg-muted/40 p-4 dark:bg-muted/30"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-bold text-foreground">
                        {clinic.name}
                      </p>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
                        <Clock className="size-3" aria-hidden="true" />
                        {clinic.schedule}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                      {clinic.address}
                    </p>
                  </li>
                ))}
              </ul>
            </SectionCard>

            <SectionCard icon={Briefcase} title="Experience">
              <ol className="relative space-y-5 border-l border-border pl-5">
                {profile.experience.map((entry) => (
                  <li key={`${entry.role}-${entry.period}`} className="relative">
                    <span
                      className="absolute -left-[26.5px] top-1.5 size-3 rounded-full border-2 border-background bg-primary"
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <p className="text-sm font-bold text-foreground">
                        {entry.role}
                      </p>
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {entry.period}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {entry.place}
                    </p>
                  </li>
                ))}
              </ol>
            </SectionCard>

            <SectionCard icon={GraduationCap} title="Education">
              <ul className="space-y-3">
                {profile.education.map((entry) => (
                  <li
                    key={`${entry.degree}-${entry.year}`}
                    className="flex items-start justify-between gap-4 rounded-xl border border-border px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground">
                        {entry.degree}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                        {entry.institution}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-primary">
                      {entry.year}
                    </span>
                  </li>
                ))}
              </ul>
            </SectionCard>

            <SectionCard icon={CalendarDays} title="Availability">
              <p className="mb-4 text-sm leading-6 text-muted-foreground">
                Weekly chamber and video slots — all times are Bangladesh Standard
                Time (GMT+6).
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {profile.availability.map((slot) => (
                  <div
                    key={slot.day}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3 dark:bg-muted/30"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground">
                        {slot.day}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                        {slot.time}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
                      {slot.mode}
                    </span>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard icon={MessageSquareText} title="Patient reviews">
              <div className="mb-5 flex flex-wrap items-center gap-4 rounded-xl border border-border bg-muted/40 px-4 py-3 dark:bg-muted/30">
                <span className="text-3xl font-extrabold text-foreground">
                  {profile.rating.average.toFixed(1)}
                </span>
                <div>
                  <StarRow rating={profile.rating.average} />
                  <p className="mt-1 text-xs font-medium text-muted-foreground">
                    Based on {profile.rating.count} verified consultations
                  </p>
                </div>
              </div>

              <ul className="space-y-4">
                {profile.reviews.map((review) => (
                  <li
                    key={review.id}
                    className="rounded-xl border border-border p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">
                          {initials(review.patient)}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-foreground">
                            {review.patient}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {review.date}
                          </p>
                        </div>
                      </div>
                      <StarRow rating={review.rating} />
                    </div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      “{review.comment}”
                    </p>
                  </li>
                ))}
              </ul>
            </SectionCard>
          </div>

          <div className="lg:col-start-2 lg:row-start-1">
            <BookingPanel
              doctorName={doctor.name}
              consultationFee={doctor.consultationFee}
            />
          </div>
        </div>
      </section>
    </>
  );
}
