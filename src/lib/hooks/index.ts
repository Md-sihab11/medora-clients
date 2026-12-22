/**
 * React Query hooks for every Medora feature.
 *
 * Each hook mirrors a documented endpoint in the backend API reference and
 * owns its own query key, so invalidation stays local to the feature.
 */
export * from "@/lib/hooks/appointments";
export * from "@/lib/hooks/doctors";
export * from "@/lib/hooks/payments";
export * from "@/lib/hooks/practice";
export * from "@/lib/hooks/support";
export * from "@/lib/hooks/admin";
export * from "@/lib/hooks/profile";
export * from "@/lib/hooks/ai";
