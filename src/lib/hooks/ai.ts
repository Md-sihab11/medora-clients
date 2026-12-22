import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type TriageResult = {
  urgency?: "LOW" | "MODERATE" | "HIGH" | "EMERGENCY";
  departmentNames?: string[];
  guidance?: string;
  disclaimer?: string;
};

export type DoctorMatch = {
  id?: string;
  name?: string;
  department?: string;
  consultationFee?: number;
  experienceYears?: number;
  city?: string;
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
