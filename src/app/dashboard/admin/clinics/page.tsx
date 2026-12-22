"use client";

import { useState } from "react";
import { Building2, MapPin, Pencil, Phone, Plus, Save, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useClinics, useCreateClinic, useUpdateClinic } from "@/lib/hooks/admin";
import type { Clinic } from "@/lib/types";

type FormValues = {
  name: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  logoUrl: string;
  coverImageUrl: string;
  isActive: boolean;
};
const EMPTY_FORM: FormValues = {
  name: "", description: "", address: "", city: "", phone: "",
  logoUrl: "", coverImageUrl: "", isActive: true,
};

export default function AdminClinicsPage() {
  const clinicsQuery = useClinics();
  const createMutation = useCreateClinic();
  const updateMutation = useUpdateClinic();
  const [editing, setEditing] = useState<Clinic | null>(null);
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [formOpen, setFormOpen] = useState(false);
  const clinics = clinicsQuery.data ?? [];
  const saving = createMutation.isPending || updateMutation.isPending;

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  }
  function openEdit(clinic: Clinic) {
    setEditing(clinic);
    setForm({
      name: clinic.name,
      description: clinic.description,
      address: clinic.address,
      city: clinic.city,
      phone: clinic.phone,
      logoUrl: clinic.logoUrl ?? "",
      coverImageUrl: clinic.coverImageUrl ?? "",
      isActive: clinic.isActive,
    });
    setFormOpen(true);
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.logoUrl.trim().startsWith("https://") || !form.coverImageUrl.trim().startsWith("https://")) {
      toast.error("Clinic logo and cover image must use HTTPS URLs");
      return;
    }
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      phone: form.phone.trim(),
      logoUrl: form.logoUrl.trim(),
      coverImageUrl: form.coverImageUrl.trim(),
    };
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, ...payload, isActive: form.isActive },
        {
          onSuccess: () => { toast.success("Clinic updated in backend"); setFormOpen(false); setEditing(null); },
          onError: (error) => toast.error(error.message),
        }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => { toast.success("Clinic created in backend"); setFormOpen(false); setForm(EMPTY_FORM); },
        onError: (error) => toast.error(error.message),
      });
    }
  }
  function toggleActive(clinic: Clinic) {
    updateMutation.mutate(
      { id: clinic.id, isActive: !clinic.isActive },
      {
        onSuccess: () => toast.success(`${clinic.name} ${clinic.isActive ? "deactivated" : "activated"}`),
        onError: (error) => toast.error(error.message),
      }
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Clinics" description="Live clinic details and image URLs from MongoDB. Changes are saved through the clinic API." actions={<Button type="button" onClick={openCreate}><Plus /> Add clinic</Button>} />

      {formOpen ? <form onSubmit={submit} className="space-y-4 rounded-2xl border border-primary/20 bg-card p-5">
        <div className="flex items-center justify-between gap-3"><h2 className="font-bold">{editing ? "Edit clinic" : "Create clinic"}</h2><Button type="button" variant="ghost" size="icon" onClick={() => setFormOpen(false)}><X /></Button></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-semibold">Clinic name<Input required minLength={2} value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} /></label>
          <label className="space-y-1.5 text-xs font-semibold">City<Input required minLength={2} value={form.city} onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))} /></label>
          <label className="space-y-1.5 text-xs font-semibold">Address<Input required minLength={5} value={form.address} onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))} /></label>
          <label className="space-y-1.5 text-xs font-semibold">Phone<Input required minLength={5} value={form.phone} onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))} /></label>
        </div>
        <label className="block space-y-1.5 text-xs font-semibold">Description<Textarea rows={3} value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} /></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-semibold">Logo URL (HTTPS)<Input required type="url" value={form.logoUrl} onChange={(event) => setForm((prev) => ({ ...prev, logoUrl: event.target.value }))} placeholder="https://…" /></label>
          <label className="space-y-1.5 text-xs font-semibold">Cover image URL (HTTPS)<Input required type="url" value={form.coverImageUrl} onChange={(event) => setForm((prev) => ({ ...prev, coverImageUrl: event.target.value }))} placeholder="https://…" /></label>
        </div>
        {editing ? <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm((prev) => ({ ...prev, isActive: event.target.checked }))} /> Active</label> : null}
        <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button><Button type="submit" disabled={saving}><Save /> {saving ? "Saving…" : editing ? "Save changes" : "Create clinic"}</Button></div>
      </form> : null}

      {clinicsQuery.isLoading ? <p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading clinics…</p>
      : clinicsQuery.isError ? <p className="rounded-xl border border-destructive/30 p-8 text-center text-sm text-destructive">{clinicsQuery.error.message}</p>
      : clinics.length === 0 ? <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">The backend has no clinics yet. Create the first clinic above.</p>
      : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {clinics.map((clinic) => <article key={clinic.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {clinic.coverImageUrl ? <img src={clinic.coverImageUrl} alt={clinic.name} className="h-36 w-full object-cover" /> : <div className="flex h-36 items-center justify-center bg-muted"><Building2 className="size-8 text-muted-foreground" /></div>}
          <div className="p-5">
            <div className="flex items-center gap-3">
              {clinic.logoUrl ? <img src={clinic.logoUrl} alt="" className="size-11 rounded-xl border border-border object-cover" /> : null}
              <div className="min-w-0 flex-1"><h2 className="truncate font-extrabold">{clinic.name}</h2><p className="text-xs text-muted-foreground">{clinic.city}</p></div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${clinic.isActive ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`}>{clinic.isActive ? "Active" : "Inactive"}</span>
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-xs leading-5 text-muted-foreground"><MapPin className="mt-0.5 size-3.5 shrink-0" />{clinic.address}</p>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground"><Phone className="size-3.5" />{clinic.phone}</p>
            <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">{clinic.description || "No description saved."}</p>
            <div className="mt-4 flex justify-end gap-2 border-t border-border pt-4">
              <Button type="button" size="sm" variant="outline" onClick={() => openEdit(clinic)}><Pencil /> Edit</Button>
              <Button type="button" size="sm" variant="ghost" disabled={updateMutation.isPending} onClick={() => toggleActive(clinic)}>{clinic.isActive ? "Deactivate" : "Activate"}</Button>
            </div>
          </div>
        </article>)}
      </div>}
      <p className="text-xs text-muted-foreground">The current backend does not provide a clinic DELETE endpoint. The create form requires both image URLs because the backend enforces them.</p>
    </div>
  );
}
