import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiList } from "@/lib/api";
import type { SupportTicket } from "@/lib/types";

export const supportKeys = {
  all: ["support"] as const,
  mine: () => [...supportKeys.all, "me"] as const,
  admin: (filters: unknown) => [...supportKeys.all, "admin", filters] as const,
};

async function fetchOwnTickets(): Promise<SupportTicket[]> {
  return api.get<SupportTicket[]>("/api/support/tickets/me");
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
  limit?: number;
  status?: string;
  search?: string;
}) {
  const params = new URLSearchParams();
  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 100));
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
