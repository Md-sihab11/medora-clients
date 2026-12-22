import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiList } from "@/lib/api";
import type { AdminPayment, Appointment, AppointmentPaymentStatus } from "@/lib/types";
import { appointmentsKeys } from "@/lib/hooks/appointments";

export const paymentsKeys = {
  all: ["payments"] as const,
  forAppointment: (appointmentId: string) =>
    [...paymentsKeys.all, "appointment", appointmentId] as const,
};

/** Payment status and payment metadata for an appointment owned by the patient. */
export function useAppointmentPayment(appointmentId?: string) {
  return useQuery({
    queryKey: paymentsKeys.forAppointment(appointmentId ?? "none"),
    enabled: Boolean(appointmentId),
    queryFn: () =>
      api.get<AppointmentPaymentStatus>(
        `/api/payments/appointment/${appointmentId}`
      ),
    refetchInterval: (query) => {
      const status = query.state.data?.paymentStatus;
      return status === "PAID" || status === "FAILED" ? false : 2500;
    },
  });
}

/**
 * Starts Stripe Checkout and returns the hosted URL to redirect to.
 * Confirmation comes from the signed webhook, never from this redirect.
 */
export function useCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (appointmentId: string) =>
      api.post<{ paymentId: string; checkoutUrl: string }>("/api/payments/checkout", {
        appointmentId,
      }),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: paymentsKeys.all });
      if (data.checkoutUrl && typeof window !== "undefined") {
        window.location.assign(data.checkoutUrl);
      }
    },
  });
}

/** Admin payment ledger with the filters supported by the backend. */
export function useAdminPaymentsAdvanced(filters: {
  page?: number;
  limit?: number;
  status?: "PENDING" | "SUCCEEDED" | "FAILED" | "ALL";
  patientId?: string;
  appointmentId?: string;
  from?: string;
  to?: string;
} = {}) {
  const params = new URLSearchParams();
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  if (filters.patientId) params.set("patientId", filters.patientId);
  if (filters.appointmentId) params.set("appointmentId", filters.appointmentId);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  const suffix = params.toString() ? `?${params.toString()}` : "";

  return useQuery({
    queryKey: [...paymentsKeys.all, "admin", filters],
    queryFn: () => apiList<AdminPayment>(`/api/admin/payments${suffix}`),
  });
}

/**
 * Own appointment records, including the payment state returned by the appointments API.
 * A separate patient payment ledger is not currently exposed by the backend.
 */
export function useMyPaymentHistory() {
  return useQuery({
    queryKey: [...appointmentsKeys.all, "me"],
    queryFn: async () => {
      const response = await fetch("/api/appointments/me", {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      const body = (await response.json().catch(() => null)) as {
        data?: Appointment[];
        message?: string;
      } | null;
      if (!response.ok) {
        throw new Error(body?.message ?? "Could not load payment statuses.");
      }
      return body?.data ?? [];
    },
  });
}

export function invalidatePayments(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.invalidateQueries({ queryKey: paymentsKeys.all });
}

export { appointmentsKeys };
