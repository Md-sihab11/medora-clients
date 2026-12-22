/** Public shapes returned by the Medora API (subset used by the UI). */

export type VerificationStatus = "PENDING_REVIEW" | "APPROVED" | "REJECTED";

export type Doctor = {
  id: string;
  userId: string;
  name: string;
  departmentId: string;
  clinicIds: string[];
  qualifications: string[];
  experienceYears: number;
  consultationFee: number;
  bio: string;
  verificationStatus: VerificationStatus;
  createdAt: string;
  /** Optional join fields populated by detail endpoints. */
  departmentName?: string;
  avatarUrl?: string | null;
  rating?: number;
  reviewCount?: number;
};

export type Department = {
  id: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
};

export type Clinic = {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  isActive: boolean;
};

export type ReviewRating = { average: number; count: number };

export type Review = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type DoctorReviews = {
  rating: ReviewRating;
  reviews: Review[];
};

export type Slot = {
  id: string;
  doctorId?: string;
  clinicId: string;
  startAt: string;
  endAt: string;
  status: "AVAILABLE" | "BOOKED";
};

export type AppointmentStatus = "BOOKED" | "COMPLETED" | "CANCELLED";
export type PaymentStatus = "NOT_INTEGRATED" | "PENDING" | "PAID" | "FAILED";

export type Appointment = {
  id: string;
  doctorId: string;
  patientId: string;
  slotId: string;
  clinicId: string;
  startAt: string;
  endAt: string;
  reason: string;
  consultationFee: number;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  patientName?: string;
};

export type AuthUser = {
  id: string;
  name?: string;
  email?: string;
  role: "PATIENT" | "DOCTOR" | "ADMIN";
  accountStatus?: "ACTIVE" | "SUSPENDED";
  avatarUrl?: string | null;
  phone?: string | null;
  bio?: string | null;
  createdAt?: string;
};
