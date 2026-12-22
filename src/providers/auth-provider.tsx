"use client";

import { createContext, useContext, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api";
import type { AuthUser } from "@/lib/types";

export const AUTH_QUERY_KEY = ["auth", "me"] as const;

/**
 * Reads the current session from the HttpOnly cookie.
 * 401 simply means "signed out" — never an error state.
 */
async function fetchSession(): Promise<AuthUser | null> {
  try {
    // The endpoint answers `{ data: { user } }` — unwrap either shape so the
    // rest of the app always sees a flat AuthUser.
    const payload = await api.get<AuthUser | { user: AuthUser }>(
      "/api/auth/me"
    );
    if (!payload) return null;
    return "user" in payload ? payload.user : payload;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401 || error.status === 403) return null;
    }
    // Network/backend failure: treat as signed out rather than crashing UI.
    return null;
  }
}

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  const session = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: fetchSession,
    staleTime: 60 * 1000,
    retry: false,
  });

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session.data ?? null,
      isLoading: session.isLoading,
      isAuthenticated: Boolean(session.data),
      refresh: async () => {
        await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      },
      logout: async () => {
        try {
          await api.post("/api/auth/logout");
        } catch {
          // Clear the local session regardless of network outcome.
        }
        queryClient.setQueryData(AUTH_QUERY_KEY, null);
      },
    }),
    [session.data, session.isLoading, queryClient]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}

/** Landing route for each role after login. */
export function dashboardPathFor(role?: string): string {
  switch ((role ?? "").toUpperCase()) {
    case "ADMIN":
      return "/dashboard/admin";
    case "DOCTOR":
      return "/dashboard/operator";
    default:
      return "/dashboard/patient";
  }
}
