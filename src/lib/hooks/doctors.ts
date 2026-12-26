import { useQuery } from "@tanstack/react-query";
import { api, apiList } from "@/lib/api";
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
 * Find one specialist using the current public list endpoint.
 * The backend does not expose GET /api/doctors/:id yet, so do not call it.
 * The current backend allows up to 50 doctors per page.
 */
export function useDoctor(doctorId?: string) {
  return useQuery({
    queryKey: doctorsKeys.detail(doctorId ?? "none"),
    enabled: Boolean(doctorId),
    queryFn: async () => {
      const result = await apiList<Doctor>("/api/doctors?limit=50");
      return result.items.find((doctor) => doctor.id === doctorId) ?? null;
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
    // Availability may be published while a patient is already viewing this page.
    refetchInterval: 10_000,
    refetchOnWindowFocus: true,
  });
}
