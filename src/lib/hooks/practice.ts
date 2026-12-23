import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { CreatedPrescription, Prescription } from "@/lib/types";

export type CreatedAvailabilitySlot = {
  id: string;
  startAt: string;
  endAt: string;
  status: "AVAILABLE" | "BOOKED";
  consultationFee?: number | null;
  mode?: "IN_PERSON" | "ONLINE";
};

export type MyAvailabilitySlot = {
  id: string;
  clinicId: string;
  startAt: string;
  endAt: string;
  status: "AVAILABLE" | "BOOKED";
  consultationFee?: number | null;
  mode?: "IN_PERSON" | "ONLINE";
};

export type AvailabilityMutationResult = {
  id: string;
  startAt: string;
  endAt: string;
  status: "AVAILABLE" | "BOOKED";
};

export const practiceKeys = {
  all: ["practice"] as const,
  slots: () => [...practiceKeys.all, "slots"] as const,
  prescriptions: () => [...practiceKeys.all, "prescriptions"] as const,
  profile: () => [...practiceKeys.all, "doctor-profile"] as const,
};

/* ------------------------------------------------------------------ */
/* Doctor profile and availability                                     */
/* ------------------------------------------------------------------ */

export type MyDoctorProfile = {
  id: string;
  verificationStatus: "PENDING_REVIEW" | "APPROVED" | "REJECTED";
  avatarUrl: string | null;
  departmentId: string;
  clinicIds: string[];
  qualifications: string[];
  experienceYears: number;
  consultationFee: number;
  bio: string;
  licenseNumber: string;
  licenseDocumentUrl?: string | null;
  licenseDocumentName?: string | null;
  verificationNote: string | null;
};

export function useMyDoctorProfile(enabled = true) {
  return useQuery({
    queryKey: practiceKeys.profile(),
    enabled,
    queryFn: () => api.get<MyDoctorProfile>("/api/doctors/me"),
  });
}

export function useMySlots() {
  return useQuery({
    queryKey: practiceKeys.slots(),
    queryFn: () => api.get<MyAvailabilitySlot[]>("/api/availability/me"),
  });
}

/** POST /api/availability — { clinicId, startAt, endAt } (ISO strings). */
export function useCreateSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { clinicId: string; startAt: string; endAt: string; consultationFee?: number; mode?: "IN_PERSON" | "ONLINE" }) =>
      api.post<AvailabilityMutationResult>("/api/availability", input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: practiceKeys.slots() });
    },
  });
}

export function useDeleteSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (slotId: string) => api.delete(`/api/availability/${slotId}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: practiceKeys.slots() });
    },
  });
}

export function useUpdateSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      slotId,
      ...patch
    }: { slotId: string; startAt?: string; endAt?: string; consultationFee?: number; mode?: "IN_PERSON" | "ONLINE" }) =>
      api.patch<AvailabilityMutationResult>(`/api/availability/${slotId}`, patch),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: practiceKeys.slots() });
    },
  });
}

/* ------------------------------------------------------------------ */
/* Prescriptions                                                       */
/* ------------------------------------------------------------------ */

export function useMyPrescriptions() {
  return useQuery({
    queryKey: practiceKeys.prescriptions(),
    queryFn: () => api.get<Prescription[]>("/api/prescriptions/me"),
  });
}

export type CreatePrescriptionInput = {
  appointmentId: string;
  diagnosisNotes: string;
  medicines: {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions?: string;
  }[];
  advice?: string;
};

export function useCreatePrescription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreatePrescriptionInput) =>
      api.post<CreatedPrescription>("/api/prescriptions", input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: practiceKeys.prescriptions() });
      await queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
  });
}
