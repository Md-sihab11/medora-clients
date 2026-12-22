import { useQuery } from "@tanstack/react-query";
import { api, apiList, ApiError } from "@/lib/api";
import type { Doctor, DoctorReviews, Slot } from "@/lib/types";

export const doctorsKeys = {
  all: ["doctors"] as const,
  list: (filters: DoctorListFilters) => [...doctorsKeys.all, "list", filters] as const,
  detail: (id: string) => [...doctorsKeys.all, "detail", id] as const,
  reviews: (id: string) => [...doctorsKeys.all, "reviews", id] as const,
  slots: (id: string) => [...doctorsKeys.all, "slots", id] as const,
};

/**
 * URL-driven search filters — mirrors the backend's
 * `searchDoctorsQuerySchema` exactly (strict schema: unknown keys are rejected).
 */
export type DoctorListFilters = {
  q?: string;
  departmentId?: string;
  clinicId?: string;
  city?: string;
  minFee?: number;
  maxFee?: number;
  sort?: "newest" | "fee-low" | "fee-high" | "experience";
  page?: number;
  limit?: number;
};

function buildQuery(filters: DoctorListFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function useDoctors(filters: DoctorListFilters) {
  return useQuery({
    queryKey: doctorsKeys.list(filters),
    queryFn: () => apiList<Doctor>(`/api/doctors${buildQuery(filters)}`),
  });
}

/**
 * Single specialist profile.
 *
 * `GET /api/doctors/:id` was approved but is not deployed yet — a 404 is
 * surfaced as `null` so the page can fall back to the list payload instead of
 * crashing.
 */
export function useDoctor(doctorId?: string) {
  return useQuery({
    queryKey: doctorsKeys.detail(doctorId ?? "none"),
    enabled: Boolean(doctorId),
    queryFn: async () => {
      try {
        return await api.get<Doctor>(`/api/doctors/${doctorId}`);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    retry: false,
  });
}

export function useDoctorReviews(doctorId?: string) {
  return useQuery({
    queryKey: doctorsKeys.reviews(doctorId ?? "none"),
    enabled: Boolean(doctorId),
    queryFn: () =>
      api.get<DoctorReviews>(`/api/reviews/doctor/${doctorId}`),
  });
}

/** Public slot search: GET /api/availability?doctorId=&from=&to= */
export function useAvailableSlots(filters: {
  doctorId?: string;
  from?: string;
  to?: string;
}) {
  return useQuery({
    queryKey: [...doctorsKeys.slots(filters.doctorId ?? "none"), filters],
    enabled: Boolean(filters.doctorId),
    queryFn: () => {
      const params = new URLSearchParams();
      if (filters.doctorId) params.set("doctorId", filters.doctorId);
      if (filters.from) params.set("from", filters.from);
      if (filters.to) params.set("to", filters.to);
      const query = params.toString();
      return api.get<Slot[]>(`/api/availability${query ? `?${query}` : ""}`);
    },
  });
}
