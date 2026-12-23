"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type ContactEnquiry = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "NEW" | "IN_REVIEW" | "RESOLVED";
  adminReply: string | null;
  createdAt: string;
  updatedAt: string;
};
export const contactEnquiryKeys = { all: ["admin", "contact-messages"] as const };
export function useAdminContactMessages() {
  return useQuery({
    queryKey: contactEnquiryKeys.all,
    queryFn: () => api.get<ContactEnquiry[]>("/api/admin/contact-messages?page=1&limit=100"),
  });
}
export function useUpdateContactMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, adminReply }: { id: string; status?: ContactEnquiry["status"]; adminReply?: string | null }) =>
      api.patch("/api/admin/contact-messages/" + id, { ...(status ? { status } : {}), ...(adminReply !== undefined ? { adminReply } : {}) }),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: contactEnquiryKeys.all }),
  });
}
