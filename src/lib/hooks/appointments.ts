import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError, type PaginationMeta } from "@/lib/api";
import type { Appointment } from "@/lib/types";
import { AUTH_QUERY_KEY } from "@/providers/auth-provider";

export const appointmentsKeys = {
  all: ["appointments"] as const,
  mine: () => [...appointmentsKeys.all, "me"] as const,
};

async function fetchMyAppointments(): Promise<{
  items: Appointment[];
  meta?: PaginationMeta;
}> {
  const response = await fetch("/api/appointments/me", {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  const body = (await response.json().catch(() => null)) as {
    data?: Appointment[];
    meta?: PaginationMeta;
    message?: string;
  } | null;

  if (!response.ok) {
    throw new ApiError(response.status, body?.message ?? "Could not load appointments.");
  }

  return { items: body?.data ?? [], meta: body?.meta };
}

/** Own appointments — role decides whether the patient or doctor view loads. */
export function useMyAppointments() {
  return useQuery({
    queryKey: appointmentsKeys.mine(),
    queryFn: fetchMyAppointments,
    select: (data) => data.items,
    // Keep patient and doctor appointment/payment badges current without a manual reload.
    refetchInterval: 10_000,
    // Patient and Doctor dashboards should reflect payment webhook/reconciliation
    // changes without requiring a manual page reload.
    refetchInterval: 10_000,
  });
}

/**
 * Cancel / complete an appointment.
 * The backend only accepts COMPLETED or CANCELLED — booking is done by
 * creating an appointment from a slot, never by patching status.
 */
export function useUpdateAppointmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
    }) =>
      api.patch<Appointment>(`/api/appointments/${id}/status`, { status }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: appointmentsKeys.all });
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
    },
  });
}

/** Exact response returned by POST /api/appointments. */
export type BookedAppointment = {
  id: string;
  status: "BOOKED";
  paymentStatus: "NOT_INTEGRATED" | "PENDING" | "PAID" | "FAILED";
  consultationFee: number;
  startAt: string;
  endAt: string;
};

/** Book an available slot: POST /api/appointments { slotId, reason }. */
export function useBookAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { slotId: string; reason: string }) =>
      api.post<BookedAppointment>("/api/appointments", input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: appointmentsKeys.all });
      await queryClient.invalidateQueries({ queryKey: ["doctors", "slots"] });
    },
  });
}


export function useMarkAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, attendanceStatus }: { id: string; attendanceStatus: "PRESENT" | "NO_SHOW" }) =>
      api.patch("/api/appointments/" + id + "/attendance", { attendanceStatus }),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: appointmentsKeys.all }),
  });
}

export function useSaveConsultationNotes() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, consultationNotes }: { id: string; consultationNotes: string }) =>
      api.patch("/api/appointments/" + id + "/notes", { consultationNotes }),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: appointmentsKeys.all }),
  });
}
