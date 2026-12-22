import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type TriageResult = {
  suggestedDepartments: string[];
  urgency: "EMERGENCY" | "ROUTINE_REVIEW";
  guidance: string;
  source: "GEMINI_AI" | "RULE_BASED_FALLBACK";
};

export type DoctorMatch = {
  id: string;
  userId: string;
  name?: string;
  department?: string;
  qualifications: string[];
  experienceYears: number;
  consultationFee: number;
  rating: number;
  reviewCount: number;
  clinics: { id: string; name: string; city: string; address: string }[];
  nextAvailableSlot: { id: string; startAt: string; endAt: string; clinicId: string } | null;
  matchScore: number;
};
/**
 * POST /api/ai/triage — symptom-based department + urgency navigation.
 * The response never contains a diagnosis; the UI must show the disclaimer.
 */
export function useTriage() {
  return useMutation({
    mutationFn: (input: { symptoms: string; age?: number; duration?: string }) =>
      api.post<TriageResult>("/api/ai/triage", input),
  });
}

/** POST /api/ai/match-doctors — specialist suggestions for a triage result. */
export function useMatchDoctors() {
  return useMutation({
    mutationFn: (input: {
      departmentNames: string[];
      city?: string;
      maxFee?: number;
      minExperience?: number;
      limit?: number;
    }) => api.post<DoctorMatch[]>("/api/ai/match-doctors", input),
  });
}
