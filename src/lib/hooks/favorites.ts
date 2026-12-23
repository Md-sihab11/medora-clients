"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { FavoriteDoctor } from "@/lib/types";
import { useAuth } from "@/lib/auth";
export const favoriteKeys = { all: ["favorites"] as const };
export function useFavorites() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: favoriteKeys.all,
    enabled: user?.role === "PATIENT",
    queryFn: () => api.get<FavoriteDoctor[]>("/api/favorites"),
  });
  const save = useMutation({
    mutationFn: (doctorId: string) => api.post<{ doctorId: string }>("/api/favorites/" + doctorId),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: favoriteKeys.all }),
  });
  const remove = useMutation({
    mutationFn: (doctorId: string) => api.delete("/api/favorites/" + doctorId),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: favoriteKeys.all }),
  });
  return { ...query, save, remove };
}
