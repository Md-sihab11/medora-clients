import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiList, ApiError } from "@/lib/api";
import type { Appointment, Payment } from "@/lib/types";
import { appointmentsKeys } from "@/lib/hooks/appointments";

export const paymentsKeys = {
  all: ["payments"] as const,
  forAppointment: (appointmentId: string) =>
    [...paymentsKeys.all, "appointment", appointmentId] as const,
};

/** Payment state for a single appointment the patient owns. */
export function useAppointmentPayment(appointmentId?: string) {
  return useQuery({
    queryKey: paymentsKeys.forAppointment(appointmentId ?? "none"),
    enabled: Boolean(appointmentId),
    queryFn: async () => {
      try {
        return await api.get<Payment>(
          `/api/payments/appointment/${appointmentId}`
        );
      } catch (error) {
        // NOT_INTEGRATED is reported as a normal state, not an error.
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
  });
}

/**
 * Starts Stripe Checkout and returns the hosted URL to redirect to.
 * Confirmation comes from the signed webhook — never from this redirect.
 */
export function useCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (appointmentId: string) =>
      api.post<{ url?: string; checkoutUrl?: string }>("/api/payments/checkout", {
        appointmentId,
      }),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["payments"] });
      const url = data?.url ?? data?.checkoutUrl;
      if (url && typeof window !== "undefined") {
        window.location.assign(url);
      }
    },
  });
}

/** Admin transaction ledger. */
export function useAdminPayments(filters: {
  page?: number;
  status?: string;
  search?: string;
}) {
  const params = new URLSearchParams();
  if (filters.page) params.set("page", String(filters.page));
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  if (filters.search) params.set("q", filters.search);
  const suffix = params.toString() ? `?${params.toString()}` : "";

  return useQuery({
    queryKey: [...paymentsKeys.all, "admin", filters],
    queryFn: () => apiList<Payment>(`/api/admin/payments${suffix}`),
  });
}

/**
 * Patient payment history.
 *
 * The API has no `/api/payments/me` endpoint (backend gap — see README), so we
 * derive it: every own appointment that has moved past NOT_INTEGRATED, with its
 * payment record joined client-side.
 */
export function useMyPaymentHistory() {
  const appointments = useQuery({
    queryKey: [...appointmentsKeys.all, "me"],
    queryFn: async () => {
      const response = await fetch("/api/appointments/me", {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      const body = (await response.json().catch(() => null)) as {
        data?: Appointment[];
      } | null;
      if (!response.ok) throw new ApiError(response.status, "Could not load payments.");
      return body?.data ?? [];
    },
  });

  return appointments;
}

export function invalidatePayments(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.invalidateQueries({ queryKey: paymentsKeys.all });
}

export { appointmentsKeys };
