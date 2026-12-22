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
  imageUrl?: string | null;
};

export type Clinic = {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  isActive: boolean;
  logoUrl?: string | null;
  coverImageUrl?: string | null;
};

export type ReviewRating = { average: number; count: number };

export type Review = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer?: {
    id: string;
    name: string;
    avatarUrl: string | null;
  } | null;
};

export type DoctorReviews = {
  rating: ReviewRating;
  reviews: Review[];
};

export type Slot = {
  id: string;
  doctorId: string;
  clinicId: string;
  startAt: string;
  endAt: string;
  /** Public availability search returns available slots only. */
  status?: "AVAILABLE" | "BOOKED";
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
  patient?: {
    id: string;
    name: string;
    avatarUrl: string | null;
  } | null;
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

export type Payment = {
  id: string;
  appointmentId: string;
  amount: number;
  currency: string;
  method?: "STRIPE";
  status: "PENDING" | "SUCCEEDED" | "FAILED";
  transactionRef?: string;
  createdAt: string;
  paidAt?: string | null;
  patientName?: string;
  doctorName?: string;
};

export type AppointmentPaymentStatus = {
  appointmentId: string;
  paymentStatus: "PAID" | "PENDING" | "FAILED" | "NOT_STARTED";
  payment: {
    paymentId: string;
    amount: number;
    currency: string;
    paidAt: string | null;
    createdAt: string;
  } | null;
};

export type Medicine = {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
};

export type CreatedPrescription = {
  id: string;
  appointmentId: string;
  createdAt: string;
};

export type Prescription = {
  id: string;
  appointmentId: string;
  diagnosisNotes: string;
  medicines: Medicine[];
  advice?: string;
  createdAt: string;
  doctorId?: string;
  patientId?: string;
  doctorName?: string;
  patientName?: string;
};

export type CreatedPrescription = {
  id: string;
  appointmentId: string;
  createdAt: string;
};

export type TicketCategory = "GENERAL" | "BILLING" | "APPOINTMENT" | "TECHNICAL" | "OTHER";
export type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

export type SupportTicket = {
  id: string;
  userId: string;
  subject: string;
  category: TicketCategory;
  status: TicketStatus;
  message: string;
  appointmentId: string | null;
  adminReply: string | null;
  repliedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminAppointment = {
  id: string;
  patientId: string;
  doctorId: string;
  slotId: string;
  clinicId: string;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
};

export type AdminPayment = {
  id: string;
  appointmentId: string;
  patientId: string;
  amount: number;
  currency: string;
  status: "PENDING" | "SUCCEEDED" | "FAILED";
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
};

/** Admin directory entry (GET /api/admin/users). */
export type User = {
  id: string;
  name: string;
  email: string;
  role: "PATIENT" | "DOCTOR" | "ADMIN";
  accountStatus: "ACTIVE" | "SUSPENDED";
  createdAt: string;
  avatarUrl?: string | null;
};

/** Pending specialist application (GET /api/admin/doctors/pending). */
export type DoctorApplication = {
  id: string;
  userId?: string;
  name?: string;
  email?: string | null;
  departmentId: string;
  departmentName?: string;
  clinicIds: string[];
  qualifications: string[];
  experienceYears: number;
  consultationFee: number;
  bio: string;
  licenseNumber: string;
  verificationStatus: VerificationStatus;
  verificationNote?: string | null;
  avatarUrl?: string | null;
  createdAt: string;
};

