"use client";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { useFavorites } from "@/lib/hooks/favorites";
export function FavoriteButton({ doctorId, compact = false }: { doctorId: string; compact?: boolean }) {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const favorites = useFavorites();
  const isSaved = (favorites.data ?? []).some((doctor) => doctor.id === doctorId);
  const busy = favorites.save.isPending || favorites.remove.isPending;
  function toggle() {
    if (isLoading || busy) return;
    if (!user) { router.push("/login?next=" + encodeURIComponent("/doctors/" + doctorId)); return; }
    if (user.role !== "PATIENT") { toast.error("Saved specialists are available for Patient accounts."); return; }
    if (isSaved) favorites.remove.mutate(doctorId, {
      onSuccess: () => toast.success("Removed from saved specialists"),
      onError: (error) => toast.error(error.message),
    });
    else favorites.save.mutate(doctorId, {
      onSuccess: () => toast.success("Specialist saved"),
      onError: (error) => toast.error(error.message),
    });
  }
  return <button type="button" onClick={toggle} disabled={busy || isLoading}
    aria-label={isSaved ? "Remove saved specialist" : "Save specialist"} aria-pressed={isSaved}
    title={isSaved ? "Remove from saved specialists" : "Save specialist"}
    className={compact ? "inline-flex size-10 items-center justify-center rounded-full border border-border bg-card/95 text-rose-600 shadow-sm transition hover:bg-card disabled:opacity-60" : "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground transition hover:bg-muted disabled:opacity-60"}>
    <Heart className={"size-4 " + (isSaved ? "fill-rose-500 text-rose-500" : "")} />
    {compact ? null : isSaved ? "Saved" : "Save specialist"}
  </button>;
}
