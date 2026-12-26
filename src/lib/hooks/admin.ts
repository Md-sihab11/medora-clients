import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiList, ApiError } from "@/lib/api";
import type {
  AdminAppointment,
  AdminPayment,
  Clinic,
  Department,
  DoctorApplication,
  SupportTicket,
  User,
} from "@/lib/types";

export const adminKeys = {
  all: ["admin"] as const,
  users: (filters: unknown) => [...adminKeys.all, "users", filters] as const,
  appointments: (filters: unknown) => [...adminKeys.all, "appointments", filters] as const,
  payments: (filters: unknown) => [...adminKeys.all, "payments", filters] as const,
  support: (filters: unknown) => [...adminKeys.all, "support", filters] as const,
  pendingDoctors: () => [...adminKeys.all, "doctors", "pending"] as const,
  departments: () => [...adminKeys.all, "departments"] as const,
  clinics: () => [...adminKeys.all, "clinics"] as const,
  analytics: (filters: unknown) => [...adminKeys.all, "analytics", filters] as const,
};

/* Users */

export function useAdminUsers(filters: {
  page?: number;
  limit?: number;
  role?: string;
}) {
  const params = new URLSearchParams();
  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 100));
  if (filters.role && filters.role !== "ALL") params.set("role", filters.role);

  return useQuery({
    queryKey: adminKeys.users(filters),
    queryFn: () => apiList<User>(`/api/admin/users?${params.toString()}`),
  });
}

export function useSetUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: "PATIENT" | "DOCTOR" }) =>
      api.patch<{ id: string; role: "PATIENT" | "DOCTOR" }>("/api/admin/users/" + id + "/role", { role }),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}

export function useSetUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, accountStatus }: { id: string; accountStatus: "ACTIVE" | "SUSPENDED" }) =>
      api.patch<{ id: string; accountStatus: "ACTIVE" | "SUSPENDED" }>(
        `/api/admin/users/${id}/status`,
        { accountStatus }
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

/* Appointments */

export function useAdminAppointments(filters: {
  page?: number;
  limit?: number;
  status?: string;
}) {
  const params = new URLSearchParams();
  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 100));
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);

  return useQuery({
    queryKey: adminKeys.appointments(filters),
    queryFn: () => apiList<AdminAppointment>(`/api/admin/appointments?${params.toString()}`),
    refetchInterval: 10_000,
    refetchInterval: 10_000,
  });
}

/* Payments */

export function useAdminPayments(filters: {
  page?: number;
  limit?: number;
  status?: string;
  from?: string;
  to?: string;
}) {
  const params = new URLSearchParams();
  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 100));
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);

  return useQuery({
    queryKey: adminKeys.payments(filters),
    queryFn: () => apiList<AdminPayment>(`/api/admin/payments?${params.toString()}`),
    refetchInterval: 10_000,
    refetchInterval: 10_000,
  });
}

/* Support */

export function useAdminSupportTickets(filters: {
  page?: number;
  limit?: number;
  status?: string;
  category?: string;
}) {
  const params = new URLSearchParams();
  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 100));
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  if (filters.category && filters.category !== "ALL") params.set("category", filters.category);

  return useQuery({
    queryKey: adminKeys.support(filters),
    queryFn: () => apiList<SupportTicket>(`/api/admin/support/tickets?${params.toString()}`),
  });
}

export function useUpdateSupportTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
      adminReply,
    }: {
      id: string;
      status?: SupportTicket["status"];
      adminReply?: string;
    }) => api.patch<SupportTicket>(`/api/admin/support/tickets/${id}`, { status, adminReply }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminKeys.support({}) });
      await queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

/* Doctor verification */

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
        message?: string;
      } | null;
      if (!response.ok) {
        throw new ApiError(response.status, body?.message ?? "Could not load applications.");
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

/* Departments and clinics */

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
    mutationFn: (input: { name: string; slug: string; description: string; imageUrl: string }) =>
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
    }: {
      id: string;
      name?: string;
      slug?: string;
      description?: string;
      imageUrl?: string;
      isActive?: boolean;
    }) => api.patch<Department>(`/api/departments/${id}`, patch),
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
      description: string;
      address: string;
      city: string;
      phone: string;
      logoUrl: string;
      coverImageUrl: string;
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
      logoUrl?: string;
      coverImageUrl?: string;
      isActive?: boolean;
    }) => api.patch<Clinic>(`/api/clinics/${id}`, patch),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminKeys.clinics() });
    },
  });
}

/* Analytics */

export type OperatorAnalytics = {
  scope?: "DOCTOR" | "PLATFORM";
  filters: {
    period: "7d" | "30d" | "90d" | "12m" | "all" | "custom";
    from: string | null;
    to: string;
  };
  overview: {
    totalAppointments: number;
    totalPatients: number;
    approvedDoctors: number;
    averageDoctorRating: number;
    totalReviews: number;
  };
  appointments: {
    byStatus: { _id: string; count: number }[];
    trend: { date: string; count: number }[];
    monthlyVolume?: { month: string; appointmentCount: number }[];
    byDepartment: { departmentId: string; departmentName: string; appointmentCount: number }[];
    topDoctors: { doctorId: string; doctorName: string; appointmentCount: number; completedAppointments: number }[];
  };
  doctorRatings?: { doctorId: string; doctorName: string; averageRating: number; reviewCount: number }[];
  revenue: {
    total: number;
    currency: string;
    byCurrency: { currency: string; grossPaid: number; successfulPayments: number }[];
    note: string;
  };
};

export function useOperatorAnalytics(filters: {
  period?: "7d" | "30d" | "90d" | "12m" | "all";
  from?: string;
  to?: string;
} = {}) {
  return useQuery({
    queryKey: adminKeys.analytics(filters),
    queryFn: () => {
      const params = new URLSearchParams();
      if (filters.period) params.set("period", filters.period);
      if (filters.from) params.set("from", filters.from);
      if (filters.to) params.set("to", filters.to);
      return api.get<OperatorAnalytics>(
        `/api/analytics/operator${params.size ? `?${params.toString()}` : ""}`
      );
    },
    retry: false,
    refetchInterval: 15_000,
    refetchInterval: 15_000,
  });
}
