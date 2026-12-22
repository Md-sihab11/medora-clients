"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2, Save, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Profile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  bio: string | null;
  avatarUrl: string | null;
  role: "PATIENT" | "DOCTOR" | "ADMIN";
  accountStatus: "ACTIVE" | "SUSPENDED";
  emailVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type UploadedImage = {
  imageUrl: string;
  displayUrl: string;
  thumbnailUrl: string;
  provider: "imgbb";
};

type ProfileDraft = {
  name: string;
  phone: string;
  bio: string;
};

function initials(name: string) {
  return name.split(" ").filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-BD", { day: "numeric", month: "long", year: "numeric" });
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const value = typeof reader.result === "string" ? reader.result : "";
      const base64 = value.split(",")[1];
      if (!base64) reject(new Error("Could not read the selected image."));
      else resolve(base64);
    };
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const { refresh } = useAuth();
  const [draft, setDraft] = useState<ProfileDraft>({ name: "", phone: "", bio: "" });
  const [draftReady, setDraftReady] = useState(false);

  const profileQuery = useQuery({
    queryKey: ["profile", "me"],
    queryFn: () => api.get<Profile>("/api/users/me"),
  });

  const profile = profileQuery.data;

  useEffect(() => {
    if (!profile || draftReady) return;
    setDraft({
      name: profile.name ?? "",
      phone: profile.phone ?? "",
      bio: profile.bio ?? "",
    });
    setDraftReady(true);
  }, [profile, draftReady]);

  const updateProfile = useMutation({
    mutationFn: (input: ProfileDraft) =>
      api.patch<Profile>("/api/users/me", {
        name: input.name.trim(),
        phone: input.phone.trim() || null,
        bio: input.bio.trim() || null,
      }),
    onSuccess: async (updated) => {
      queryClient.setQueryData(["profile", "me"], updated);
      await refresh();
      toast.success("Profile updated successfully");
    },
    onError: (error) => toast.error(error.message),
  });

  const uploadAvatar = useMutation({
    mutationFn: async (file: File) => {
      if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
        throw new Error("Choose a JPG, PNG, WEBP or GIF image.");
      }
      if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
        throw new Error("Profile photos must be 5 MB or smaller.");
      }

      const imageBase64 = await readFileAsBase64(file);
      const uploaded = await api.post<UploadedImage>("/api/uploads/image", {
        imageBase64,
        mimeType: file.type,
        fileName: file.name,
      });
      return api.patch<Profile>("/api/users/me", { avatarUrl: uploaded.imageUrl });
    },
    onSuccess: async (updated) => {
      queryClient.setQueryData(["profile", "me"], updated);
      await refresh();
      toast.success("Profile photo uploaded and saved");
    },
    onError: (error) => toast.error(error.message),
  });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.name.trim().length < 2) {
      toast.error("Name must contain at least 2 characters.");
      return;
    }
    if (draft.phone.trim() && draft.phone.trim().length < 7) {
      toast.error("Phone number must contain at least 7 characters.");
      return;
    }
    if (draft.bio.trim().length > 500) {
      toast.error("Bio cannot exceed 500 characters.");
      return;
    }
    updateProfile.mutate(draft);
  }

  function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) uploadAvatar.mutate(file);
  }

  if (profileQuery.isLoading) {
    return <div className="rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">Loading your profile from Medora…</div>;
  }

  if (profileQuery.isError || !profile) {
    return (
      <div className="space-y-4">
        <PageHeader title="Profile settings" description="Your profile is loaded from your authenticated Medora account." />
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
          {profileQuery.error?.message ?? "Profile data could not be loaded."}
          <Button type="button" variant="outline" className="ml-3" onClick={() => void profileQuery.refetch()}>Try again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Profile settings" description="Your saved account details come from the Medora backend. Changes are written to your account." />

      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-primary/10 text-2xl font-extrabold text-primary">
            {profile.avatarUrl ? (
              <Image src={profile.avatarUrl} alt={profile.name} fill unoptimized sizes="96px" className="object-cover" />
            ) : <span>{initials(profile.name)}</span>}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-extrabold text-foreground">{profile.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{profile.email}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{profile.role}</span>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">{profile.accountStatus}</span>
              {profile.emailVerifiedAt ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400"><ShieldCheck className="size-3.5" /> Email verified</span> : null}
            </div>
            <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-bold text-foreground transition hover:bg-muted">
              {uploadAvatar.isPending ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
              {uploadAvatar.isPending ? "Uploading photo…" : "Upload profile photo"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={handleAvatarChange} disabled={uploadAvatar.isPending} />
            </label>
            <p className="mt-2 text-[11px] text-muted-foreground">JPG, PNG, WEBP or GIF · Maximum 5 MB · Saved through Medora's image upload service.</p>
          </div>
        </div>
      </section>

      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-2"><UserRound className="size-5 text-primary" /><h2 className="font-bold text-foreground">Personal information</h2></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-bold text-muted-foreground">Full name
            <Input required minLength={2} maxLength={80} value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} className="mt-1 text-foreground" />
          </label>
          <label className="space-y-1.5 text-xs font-bold text-muted-foreground">Email address
            <Input value={profile.email} disabled readOnly className="mt-1 text-foreground" />
            <span className="block text-[11px] font-normal">Email changes are not supported by the current profile API.</span>
          </label>
          <label className="space-y-1.5 text-xs font-bold text-muted-foreground">Phone number
            <Input type="tel" minLength={7} maxLength={20} value={draft.phone} onChange={(event) => setDraft((current) => ({ ...current, phone: event.target.value }))} placeholder="Add your phone number" className="mt-1 text-foreground" />
          </label>
          <label className="space-y-1.5 text-xs font-bold text-muted-foreground">Account created
            <Input value={formatDate(profile.createdAt)} disabled readOnly className="mt-1 text-foreground" />
          </label>
        </div>
        <label className="block space-y-1.5 text-xs font-bold text-muted-foreground">Bio
          <Textarea maxLength={500} rows={4} value={draft.bio} onChange={(event) => setDraft((current) => ({ ...current, bio: event.target.value }))} placeholder="Add a short profile description" className="mt-1 text-foreground" />
          <span className="block text-right text-[11px] font-normal">{draft.bio.length}/500</span>
        </label>
        <div className="flex justify-end">
          <Button type="submit" disabled={updateProfile.isPending || uploadAvatar.isPending}>
            {updateProfile.isPending ? <Loader2 className="animate-spin" /> : <Save className="size-4" />}
            {updateProfile.isPending ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </form>
      <p className="text-xs text-muted-foreground">Profile fields displayed here are read from GET /api/users/me. Name, phone, bio and avatar are updated through the authenticated backend endpoints. Email and role are read-only.</p>
    </div>
  );
}
