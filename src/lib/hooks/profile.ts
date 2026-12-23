import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { AUTH_QUERY_KEY } from "@/providers/auth-provider";
import type { AuthUser } from "@/lib/types";

export const profileKeys = {
  me: ["profile", "me"] as const,
  application: ["profile", "application"] as const,
};

/** GET /api/users/me — richer profile payload than the session cookie. */
export function useProfile() {
  return useQuery({
    queryKey: profileKeys.me,
    queryFn: async () => {
      const payload = await api.get<AuthUser | { user: AuthUser }>("/api/users/me");
      if (!payload) return null;
      return "user" in payload ? payload.user : payload;
    },
    retry: false,
  });
}

export type UpdateProfileInput = {
  name?: string;
  phone?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
};

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateProfileInput) => {
      const payload = await api.patch<AuthUser | { user: AuthUser }>(
        "/api/users/me",
        input
      );
      if (!payload) return input as AuthUser;
      return "user" in payload ? payload.user : payload;
    },
    onSuccess: async (user) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, (previous: AuthUser | null) =>
        previous ? { ...previous, ...user } : user
      );
      await queryClient.invalidateQueries({ queryKey: profileKeys.me });
    },
  });
}

/** Own specialist application / doctor profile: GET /api/doctors/me */
export function useMyApplication() {
  return useQuery({
    queryKey: profileKeys.application,
    queryFn: async () => {
      const response = await fetch("/api/doctors/me", {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) return null;
      const body = (await response.json().catch(() => null)) as { data?: unknown };
      return (body?.data ?? null) as Record<string, unknown> | null;
    },
    retry: false,
  });
}

export type ApplyDoctorInput = {
  departmentId: string;
  clinicIds: string[];
  qualifications: string[];
  experienceYears: number;
  consultationFee: number;
  bio: string;
  licenseNumber: string;
  licenseDocumentUrl: string;
  licenseDocumentName: string;
};

/** POST /api/doctors/apply — starts the admin credential review. */
export function useApplyAsDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ApplyDoctorInput) =>
      api.post("/api/doctors/apply", input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: profileKeys.application });
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
    },
  });
}
