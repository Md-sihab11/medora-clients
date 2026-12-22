import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiList, ApiError } from "@/lib/api";
import type {
  Clinic,
  Department,
  DoctorApplication,
  User,
} from "@/lib/types";

export const adminKeys = {
  all: ["admin"] as const,
  users: (filters: unknown) => [...adminKeys.all, "users", filters] as const,
  appointments: (filters: unknown) => [...adminKeys.all, "appointments", filters] as const,
  pendingDoctors: () => [...adminKeys.all, "doctors", "pending"] as const,
  departments: () => [...adminKeys.all, "departments"] as const,
  clinics: () => [...adminKeys.all, "clinics"] as const,
  analytics: (filters: unknown) => [...adminKeys.all, "analytics", filters] as const,
};

/* ------------------------------- Users ---------------------------- */

export function useAdminUsers(filters: {
  page?: number;
  role?: string;
  search?: string;
}) {
  const params = new URLSearchParams();
  if (filters.page) params.set("page", String(filters.page));
  if (filters.role && filters.role !== "ALL") params.set("role", filters.role);
  if (filters.search) params.set("q", filters.search);
  const query = params.toString();

  return useQuery({
    queryKey: adminKeys.users(filters),
    queryFn: () => apiList<User>(`/api/admin/users${query ? `?${query}` : ""}`),
  });
}

export function useSetUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, accountStatus }: { id: string; accountStatus: "ACTIVE" | "SUSPENDED" }) =>
      api.patch<User>(`/api/admin/users/${id}/status`, { accountStatus }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

/* --------------------------- Appointments ------------------------- */

export function useAdminAppointments(filters: {
  page?: number;
  status?: string;
  search?: string;
  from?: string;
  to?: string;
}) {
  const params = new URLSearchParams();
  if (filters.page) params.set("page", String(filters.page));
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  if (filters.search) params.set("q", filters.search);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  const query = params.toString();

  return useQuery({
    queryKey: adminKeys.appointments(filters),
    queryFn: () =>
      apiList<unknown>(`/api/admin/appointments${query ? `?${query}` : ""}`),
  });
}

/* ------------------------ Doctor verification -------------------- */

export function usePendingDoctors() {
  return useQuery({
    queryKey: adminKeys.pendingDoctors(),
    queryFn: async () => {
      const response = await fetch("/api/admin/doctors/pending", {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      const body = (await response.json().catch(() => null)) as {
        data?: DoctorApplication[];
      } | null;
      if (!response.ok) {
        throw new ApiError(response.status, "Could not load applications.");
      }
      return body?.data ?? [];
    },
  });
}

export function useReviewDoctorApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
      note,
    }: {
      id: string;
      status: "APPROVED" | "REJECTED";
      note?: string;
    }) => api.patch(`/api/admin/doctors/${id}/review`, { status, note }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminKeys.all });
      await queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
  });
}

/* --------------------- Departments & clinics ---------------------- */

export function useDepartments() {
  return useQuery({
    queryKey: adminKeys.departments(),
    queryFn: () => api.get<Department[]>("/api/departments"),
  });
}

export function useClinics() {
  return useQuery({
    queryKey: adminKeys.clinics(),
    queryFn: () => api.get<Clinic[]>("/api/clinics"),
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { name: string; slug: string; description?: string }) =>
      api.post<Department>("/api/departments", input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminKeys.departments() });
    },
  });
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      ...patch
    }: { id: string; name?: string; slug?: string; description?: string; isActive?: boolean }) =>
      api.patch<Department>(`/api/departments/${id}`, patch),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminKeys.departments() });
    },
  });
}

export function useCreateClinic() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      name: string;
      description?: string;
      address: string;
      city: string;
      phone: string;
    }) => api.post<Clinic>("/api/clinics", input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminKeys.clinics() });
    },
  });
}

export function useUpdateClinic() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      ...patch
    }: {
      id: string;
      name?: string;
      description?: string;
      address?: string;
      city?: string;
      phone?: string;
      isActive?: boolean;
    }) => api.patch<Clinic>(`/api/clinics/${id}`, patch),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminKeys.clinics() });
    },
  });
}

/* ---------------------------- Analytics --------------------------- */

export type OperatorAnalytics = {
  totals?: Record<string, number>;
  daily?: { date: string; count: number }[];
  monthly?: { month: string; appointments: number; revenue: number }[];
  departments?: { name: string; count: number }[];
  topDoctors?: { name: string; appointments: number; revenue: number; rating: number }[];
};

/**
 * GET /api/analytics/operator — date-range filterable.
 * Approved backend tweak allows DOCTOR here too; until deployed, non-admins
 * receive a 403 which the page surfaces as an "admin only" notice.
 */
export function useOperatorAnalytics(filters: { from?: string; to?: string } = {}) {
  return useQuery({
    queryKey: adminKeys.analytics(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.from) params.set("from", filters.from);
      if (filters.to) params.set("to", filters.to);
      const query = params.toString();
      try {
        return await api.get<OperatorAnalytics>(
          `/api/analytics/operator${query ? `?${query}` : ""}`
        );
      } catch (error) {
        if (error instanceof ApiError && error.status === 403) return null;
        throw error;
      }
    },
    retry: false,
  });
}
