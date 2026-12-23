"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2, Save, ShieldCheck, UserRound, Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useDepartments, useClinics } from "@/lib/hooks/admin";
import { useApplyAsDoctor } from "@/lib/hooks/profile";
import { useMyDoctorProfile } from "@/lib/hooks/practice";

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

type DoctorApplicationDraft = {
  departmentId: string;
  clinicIds: string[];
  qualifications: string;
  experienceYears: string;
  consultationFee: string;
  bio: string;
  licenseNumber: string;
  licenseDocumentUrl: string;
  licenseDocumentName: string;
};

const EMPTY_APPLICATION: DoctorApplicationDraft = {
  departmentId: "",
  clinicIds: [],
  qualifications: "",
  experienceYears: "0",
  consultationFee: "",
  bio: "",
  licenseNumber: "",
  licenseDocumentUrl: "",
  licenseDocumentName: "",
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

function statusClass(status: string) {
  if (status === "APPROVED") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400";
  if (status === "REJECTED") return "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400";
  return "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400";
}

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const { user, refresh } = useAuth();
  const [draft, setDraft] = useState<ProfileDraft>({ name: "", phone: "", bio: "" });
  const [draftReady, setDraftReady] = useState(false);
  const [application, setApplication] = useState<DoctorApplicationDraft>(EMPTY_APPLICATION);

  const profileQuery = useQuery({
    queryKey: ["profile", "me"],
    queryFn: () => api.get<Profile>("/api/users/me"),
  });

  const departmentsQuery = useDepartments();
  const clinicsQuery = useClinics();
  const doctorProfileQuery = useMyDoctorProfile(user?.role === "DOCTOR");
  const applyDoctor = useApplyAsDoctor();
  const profile = profileQuery.data;

  const eligibleDepartments = useMemo(
    () => (departmentsQuery.data ?? []).filter((item) => item.isActive && item.imageUrl?.startsWith("https://")),
    [departmentsQuery.data]
  );
  const eligibleClinics = useMemo(
    () => (clinicsQuery.data ?? []).filter((item) =>
      item.isActive && item.logoUrl?.startsWith("https://") && item.coverImageUrl?.startsWith("https://")
    ),
    [clinicsQuery.data]
  );
  const departmentNames = new Map((departmentsQuery.data ?? []).map((item) => [item.id, item.name]));
  const clinicNames = new Map((clinicsQuery.data ?? []).map((item) => [item.id, item.name]));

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

  const uploadLicenseDocument = useMutation({
    mutationFn: async (file: File) => {
      if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
        throw new Error("Upload a JPG, PNG, WEBP or GIF scan of your licence or certificate.");
      }
      if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
        throw new Error("The licence or certificate scan must be 5 MB or smaller.");
      }
      const imageBase64 = await readFileAsBase64(file);
      const uploaded = await api.post<UploadedImage>("/api/uploads/image", {
        imageBase64,
        mimeType: file.type,
        fileName: file.name,
      });
      return { imageUrl: uploaded.imageUrl, fileName: file.name };
    },
    onSuccess: ({ imageUrl, fileName }) => {
      setApplication((current) => ({ ...current, licenseDocumentUrl: imageUrl, licenseDocumentName: fileName }));
      toast.success("Licence document uploaded for administrator review");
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

  function submitProfile(event: React.FormEvent<HTMLFormElement>) {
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

  function handleLicenseDocumentChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) uploadLicenseDocument.mutate(file);
  }

  function submitDoctorApplication(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const qualifications = application.qualifications
      .split("\n")
      .map((value) => value.trim())
      .filter(Boolean);
    const experienceYears = Number(application.experienceYears);
    const consultationFee = Number(application.consultationFee);

    if (!profile?.avatarUrl?.startsWith("https://")) {
      toast.error("Upload your professional profile photo before applying.");
      return;
    }
    if (!eligibleDepartments.some((item) => item.id === application.departmentId)) {
      toast.error("Choose an active department published by Medora.");
      return;
    }
    if (application.clinicIds.length < 1 || application.clinicIds.length > 10) {
      toast.error("Choose at least one active clinic.");
      return;
    }
    if (qualifications.length < 1 || qualifications.length > 10 || qualifications.some((value) => value.length < 2 || value.length > 120)) {
      toast.error("Add 1 to 10 qualifications. Each must be 2 to 120 characters.");
      return;
    }
    if (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 60) {
      toast.error("Experience must be a whole number between 0 and 60.");
      return;
    }
    if (!Number.isFinite(consultationFee) || consultationFee < 0 || consultationFee > 100000) {
      toast.error("Enter a valid consultation fee between 0 and 100000 BDT.");
      return;
    }
    if (application.bio.trim().length < 20 || application.bio.trim().length > 2000) {
      toast.error("Professional bio must be 20 to 2000 characters.");
      return;
    }
    if (application.licenseNumber.trim().length < 3 || application.licenseNumber.trim().length > 100) {
      toast.error("Enter a valid professional licence number.");
      return;
    }
    if (!application.licenseDocumentUrl.startsWith("https://") || !application.licenseDocumentName) {
      toast.error("Upload a clear image of your professional licence or certificate.");
      return;
    }

    applyDoctor.mutate(
      {
        departmentId: application.departmentId,
        clinicIds: application.clinicIds,
        qualifications,
        experienceYears,
        consultationFee,
        bio: application.bio.trim(),
        licenseNumber: application.licenseNumber.trim(),
        licenseDocumentUrl: application.licenseDocumentUrl,
        licenseDocumentName: application.licenseDocumentName,
      },
      {
        onSuccess: async () => {
          toast.success("Doctor application submitted for administrator review.");
          await queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
          await refresh();
        },
        onError: (error) => toast.error(error.message),
      }
    );
  }

  function toggleClinic(clinicId: string, checked: boolean) {
    setApplication((current) => ({
      ...current,
      clinicIds: checked
        ? [...current.clinicIds, clinicId]
        : current.clinicIds.filter((id) => id !== clinicId),
    }));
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

      <form onSubmit={submitProfile} className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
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

      {profile.role === "PATIENT" ? (
        <section className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2"><Stethoscope className="size-5 text-primary" /><h2 className="font-bold text-foreground">Apply as a doctor</h2></div>
          <p className="text-sm leading-6 text-muted-foreground">Doctor applications are saved in Medora and reviewed by an administrator. A professional profile photo is required before you can submit.</p>
          {!profile.avatarUrl ? <p className="rounded-xl border border-amber-300/40 bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">Upload your profile photo above first. The backend requires a saved HTTPS image URL for doctor applications.</p> : null}

          {departmentsQuery.isLoading || clinicsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading active departments and clinics…</p>
          : departmentsQuery.isError ? <p className="text-sm text-destructive">{departmentsQuery.error.message}</p>
          : clinicsQuery.isError ? <p className="text-sm text-destructive">{clinicsQuery.error.message}</p>
          : eligibleDepartments.length === 0 || eligibleClinics.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">The backend has no active department and clinic combination eligible for applications yet. Required department and clinic images must be published first.</p>
          ) : (
            <form onSubmit={submitDoctorApplication} className="space-y-4">
              <label className="block space-y-1.5 text-xs font-bold text-muted-foreground">Medical department
                <select required value={application.departmentId} onChange={(event) => setApplication((current) => ({ ...current, departmentId: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal text-foreground">
                  <option value="">Choose a published department</option>
                  {eligibleDepartments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
                </select>
              </label>

              <fieldset className="space-y-2">
                <legend className="text-xs font-bold text-muted-foreground">Clinics where you practise (choose at least one)</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {eligibleClinics.map((clinic) => (
                    <label key={clinic.id} className="flex items-start gap-2 rounded-xl border border-border p-3 text-sm">
                      <input type="checkbox" checked={application.clinicIds.includes(clinic.id)} onChange={(event) => toggleClinic(clinic.id, event.target.checked)} className="mt-0.5" />
                      <span><span className="block font-semibold text-foreground">{clinic.name}</span><span className="block text-xs text-muted-foreground">{clinic.city}</span></span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="block space-y-1.5 text-xs font-bold text-muted-foreground">Qualifications (one per line, 1–10)
                <Textarea required rows={3} value={application.qualifications} onChange={(event) => setApplication((current) => ({ ...current, qualifications: event.target.value }))} placeholder={"MBBS\nFCPS (Cardiology)"} className="mt-1 text-sm font-normal text-foreground" />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-bold text-muted-foreground">Years of experience
                  <Input required type="number" min={0} max={60} step={1} value={application.experienceYears} onChange={(event) => setApplication((current) => ({ ...current, experienceYears: event.target.value }))} className="mt-1 text-foreground" />
                </label>
                <label className="space-y-1.5 text-xs font-bold text-muted-foreground">Consultation fee (BDT)
                  <Input required type="number" min={0} max={100000} step="any" value={application.consultationFee} onChange={(event) => setApplication((current) => ({ ...current, consultationFee: event.target.value }))} placeholder="e.g. 800" className="mt-1 text-foreground" />
                </label>
              </div>

              <label className="block space-y-1.5 text-xs font-bold text-muted-foreground">Professional bio (20–2000 characters)
                <Textarea required minLength={20} maxLength={2000} rows={4} value={application.bio} onChange={(event) => setApplication((current) => ({ ...current, bio: event.target.value }))} placeholder="Describe your clinical experience and professional focus…" className="mt-1 text-sm font-normal text-foreground" />
              </label>
              <label className="block space-y-1.5 text-xs font-bold text-muted-foreground">Professional licence number
                <Input required minLength={3} maxLength={100} value={application.licenseNumber} onChange={(event) => setApplication((current) => ({ ...current, licenseNumber: event.target.value }))} placeholder="Enter your BMDC or relevant licence number" className="mt-1 text-foreground" />
              </label>
              <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-4">
                <label htmlFor="license-document" className="block text-xs font-bold text-muted-foreground">Upload licence / certificate scan</label>
                <Input id="license-document" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleLicenseDocumentChange} disabled={uploadLicenseDocument.isPending} className="mt-1 text-sm" />
                <p className="text-xs text-muted-foreground">JPG, PNG, WEBP or GIF image, maximum 5 MB. The administrator will inspect this document before approval.</p>
                {uploadLicenseDocument.isPending ? <p className="text-xs font-semibold text-primary">Uploading document…</p> : null}
                {application.licenseDocumentUrl ? <a href={application.licenseDocumentUrl} target="_blank" rel="noreferrer" className="inline-flex text-xs font-bold text-primary underline">View uploaded document: {application.licenseDocumentName}</a> : <p className="text-xs text-muted-foreground">No licence document uploaded yet.</p>}
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={applyDoctor.isPending || uploadLicenseDocument.isPending || !profile.avatarUrl || !application.licenseDocumentUrl}>
                  {applyDoctor.isPending ? <Loader2 className="animate-spin" /> : <Stethoscope className="size-4" />}
                  {applyDoctor.isPending ? "Submitting application…" : "Submit doctor application"}
                </Button>
              </div>
            </form>
          )}
        </section>
      ) : profile.role === "DOCTOR" ? (
        <section className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2"><Stethoscope className="size-5 text-primary" /><h2 className="font-bold text-foreground">Doctor application</h2></div>
            {doctorProfileQuery.data ? <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(doctorProfileQuery.data.verificationStatus)}`}>{doctorProfileQuery.data.verificationStatus.replace("_", " ")}</span> : null}
          </div>
          {doctorProfileQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading your doctor application…</p>
          : doctorProfileQuery.isError ? <p className="text-sm text-destructive">{doctorProfileQuery.error.message}</p>
          : doctorProfileQuery.data ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><p className="text-xs text-muted-foreground">Department</p><p className="mt-1 text-sm font-semibold">{departmentNames.get(doctorProfileQuery.data.departmentId) ?? "Department unavailable"}</p></div>
                <div><p className="text-xs text-muted-foreground">Clinics</p><p className="mt-1 text-sm font-semibold">{doctorProfileQuery.data.clinicIds.map((id) => clinicNames.get(id) ?? id).join(", ")}</p></div>
                <div><p className="text-xs text-muted-foreground">Qualifications</p><p className="mt-1 text-sm font-semibold">{doctorProfileQuery.data.qualifications.join(", ")}</p></div>
                <div><p className="text-xs text-muted-foreground">Experience</p><p className="mt-1 text-sm font-semibold">{doctorProfileQuery.data.experienceYears} years</p></div>
                <div><p className="text-xs text-muted-foreground">Consultation fee</p><p className="mt-1 text-sm font-semibold">৳ {doctorProfileQuery.data.consultationFee.toLocaleString()}</p></div>
                <div><p className="text-xs text-muted-foreground">Licence number</p><p className="mt-1 text-sm font-semibold">{doctorProfileQuery.data.licenseNumber}</p></div>
              </div>
              <div><p className="text-xs text-muted-foreground">Professional bio</p><p className="mt-1 whitespace-pre-wrap text-sm leading-6">{doctorProfileQuery.data.bio}</p></div>
              {doctorProfileQuery.data.verificationNote ? <p className="rounded-xl border border-border bg-muted/40 p-3 text-sm">Administrator note: {doctorProfileQuery.data.verificationNote}</p> : null}
              <p className="text-xs text-muted-foreground">Doctor application information is read from GET /api/doctors/me. The current backend does not expose a doctor-profile update endpoint.</p>
            </>
          ) : null}
        </section>
      ) : null}

      <p className="text-xs text-muted-foreground">Profile fields are read from GET /api/users/me. Name, phone, bio and avatar are updated through authenticated backend endpoints. Email and role are read-only.</p>
    </div>
  );
}
