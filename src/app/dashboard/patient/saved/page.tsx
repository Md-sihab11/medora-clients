"use client";
import Link from "next/link";
import { Heart, Stethoscope } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SafeMediaImage } from "@/components/shared/safe-media-image";
import { FavoriteButton } from "@/components/doctors/favorite-button";
import { useFavorites } from "@/lib/hooks/favorites";
import { useDepartments } from "@/lib/hooks/admin";
export default function SavedSpecialistsPage() {
  const favorites = useFavorites();
  const departmentsQuery = useDepartments();
  const departments = new Map((departmentsQuery.data ?? []).map((item) => [item.id, item.name]));
  const doctors = favorites.data ?? [];
  return <div className="space-y-6">
    <PageHeader title="Saved specialists" description="Doctors you bookmarked for quicker access to their profiles and appointment slots." />
    {favorites.isLoading ? <p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading saved specialists…</p>
    : favorites.isError ? <p className="rounded-xl border border-destructive/30 p-8 text-center text-sm text-destructive">{favorites.error.message}</p>
    : doctors.length === 0 ? <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
      <Heart className="mx-auto size-9 text-muted-foreground" /><h2 className="mt-3 font-bold text-foreground">No saved specialists yet</h2>
      <p className="mt-1 text-sm text-muted-foreground">Save a verified doctor from the specialist directory to keep the profile here.</p>
      <Link href="/doctors" className="mt-5 inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground">Browse specialists</Link>
    </div> : <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {doctors.map((doctor) => <article key={doctor.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="relative h-48 bg-muted">
          <SafeMediaImage src={doctor.avatarUrl} alt={doctor.name} sizes="(max-width: 640px) 100vw, 33vw" className="object-contain p-2"
            fallback={<div className="flex h-full items-center justify-center bg-primary/5"><Stethoscope className="size-10 text-primary" /></div>} />
          <div className="absolute right-3 top-3"><FavoriteButton doctorId={doctor.id} compact /></div>
        </div>
        <div className="space-y-3 p-5"><div><h2 className="font-bold text-foreground">{doctor.name}</h2><p className="mt-1 text-xs font-semibold text-primary">{departments.get(doctor.departmentId) ?? "Medical specialist"}</p></div>
          <p className="text-sm text-muted-foreground">{doctor.qualifications.join(" · ")}</p>
          <p className="text-xs text-muted-foreground">{doctor.experienceYears} years experience · ৳{doctor.consultationFee.toLocaleString()}</p>
          <Link href={"/doctors/" + doctor.id} className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">View profile & availability</Link>
        </div>
      </article>)}
    </div>}
  </div>;
}
