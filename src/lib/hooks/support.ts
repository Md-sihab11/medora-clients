import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiList, ApiError } from "@/lib/api";
import type { SupportTicket } from "@/lib/types";

export const supportKeys = {
  all: ["support"] as const,
  mine: () => [...supportKeys.all, "me"] as const,
  admin: (filters: unknown) => [...supportKeys.all, "admin", filters] as const,
};

async function fetchOwnTickets(): Promise<SupportTicket[]> {
  const response = await fetch("/api/support/tickets/me", {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  const body = (await response.json().catch(() => null)) as {
    data?: SupportTicket[];
    message?: string;
  } | null;

  if (!response.ok) {
    // No tickets yet is a perfectly normal state for a new account.
    if (response.status === 404) return [];
    throw new ApiError(response.status, body?.message ?? "Could not load tickets.");
  }

  return body?.data ?? [];
}

export function useMyTickets() {
  return useQuery({
    queryKey: supportKeys.mine(),
    queryFn: fetchOwnTickets,
  });
}

export type CreateTicketInput = {
  subject: string;
  category: "GENERAL" | "BILLING" | "APPOINTMENT" | "TECHNICAL" | "OTHER";
  message: string;
  appointmentId?: string;
};

export function useCreateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTicketInput) =>
      api.post<SupportTicket>("/api/support/tickets", input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: supportKeys.all });
    },
  });
}

/* ------------------------------- Admin ---------------------------- */

export function useAdminTickets(filters: {
  page?: number;
  status?: string;
  search?: string;
}) {
  const params = new URLSearchParams();
  if (filters.page) params.set("page", String(filters.page));
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  if (filters.search) params.set("q", filters.search);
  const query = params.toString();

  return useQuery({
    queryKey: supportKeys.admin(filters),
    queryFn: () =>
      apiList<SupportTicket>(
        `/api/admin/support/tickets${query ? `?${query}` : ""}`
      ),
  });
}

export function useUpdateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
      adminReply,
    }: {
      id: string;
      status?: SupportTicket["status"];
      adminReply?: string | null;
    }) => api.patch<SupportTicket>(`/api/admin/support/tickets/${id}`, { status, adminReply }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: supportKeys.all });
    },
  });
}
