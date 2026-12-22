"use client";

import { useState } from "react";
import { Activity, Pencil, Plus, Save, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateDepartment, useDepartments, useUpdateDepartment } from "@/lib/hooks/admin";
import type { Department } from "@/lib/types";

type FormValues = { name: string; slug: string; description: string; imageUrl: string; isActive: boolean };
const EMPTY_FORM: FormValues = { name: "", slug: "", description: "", imageUrl: "", isActive: true };

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export default function AdminDepartmentsPage() {
  const departmentsQuery = useDepartments();
  const createMutation = useCreateDepartment();
  const updateMutation = useUpdateDepartment();
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [formOpen, setFormOpen] = useState(false);

  const departments = departmentsQuery.data ?? [];
  const saving = createMutation.isPending || updateMutation.isPending;

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  }

  function openEdit(department: Department) {
    setEditing(department);
    setForm({
      name: department.name,
      slug: department.slug,
      description: department.description,
      imageUrl: department.imageUrl ?? "",
      isActive: department.isActive,
    });
    setFormOpen(true);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.imageUrl.trim().startsWith("https://")) {
      toast.error("Department image must be a valid HTTPS URL");
      return;
    }
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
    };

    if (editing) {
      updateMutation.mutate(
        { id: editing.id, ...payload, isActive: form.isActive },
        {
          onSuccess: () => { toast.success("Department updated in backend"); setFormOpen(false); setEditing(null); },
          onError: (error) => toast.error(error.message),
        }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => { toast.success("Department created in backend"); setFormOpen(false); setForm(EMPTY_FORM); },
        onError: (error) => toast.error(error.message),
      });
    }
  }

  function toggleActive(department: Department) {
    updateMutation.mutate(
      { id: department.id, isActive: !department.isActive },
      {
        onSuccess: () => toast.success(`${department.name} ${department.isActive ? "deactivated" : "activated"}`),
        onError: (error) => toast.error(error.message),
      }
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments"
        description="Live department records from MongoDB. Create and update actions are sent to the backend."
        actions={<Button type="button" onClick={openCreate}><Plus /> Add department</Button>}
      />

      {formOpen ? (
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-primary/20 bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-bold">{editing ? "Edit department" : "Create department"}</h2>
            <Button type="button" variant="ghost" size="icon" onClick={() => setFormOpen(false)}><X /></Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-semibold">Department name
              <Input required minLength={2} maxLength={100} value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value, slug: editing ? prev.slug : prev.slug || slugify(event.target.value) }))} placeholder="Cardiology" />
            </label>
            <label className="space-y-1.5 text-xs font-semibold">Slug
              <Input required value={form.slug} onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))} placeholder="cardiology" />
            </label>
          </div>
          <label className="block space-y-1.5 text-xs font-semibold">Description
            <Textarea rows={3} value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} placeholder="Department description from admin input" />
          </label>
          <label className="block space-y-1.5 text-xs font-semibold">Department image URL (HTTPS)
            <Input required type="url" value={form.imageUrl} onChange={(event) => setForm((prev) => ({ ...prev, imageUrl: event.target.value }))} placeholder="https://…" />
          </label>
          {editing ? <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm((prev) => ({ ...prev, isActive: event.target.checked }))} /> Active</label> : null}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}><Save /> {saving ? "Saving…" : editing ? "Save changes" : "Create department"}</Button>
          </div>
        </form>
      ) : null}

      {departmentsQuery.isLoading ? <p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading departments…</p>
      : departmentsQuery.isError ? <p className="rounded-xl border border-destructive/30 p-8 text-center text-sm text-destructive">{departmentsQuery.error.message}</p>
      : departments.length === 0 ? <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">The backend has no departments yet. Create the first department above.</p>
      : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {departments.map((department) => <article key={department.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {department.imageUrl ? <img src={department.imageUrl} alt={department.name} className="h-36 w-full object-cover" /> : <div className="flex h-36 items-center justify-center bg-muted text-muted-foreground"><Activity className="size-8" /></div>}
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div><h2 className="font-extrabold">{department.name}</h2><p className="mt-1 font-mono text-xs text-primary">/{department.slug}</p></div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${department.isActive ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`}>{department.isActive ? "Active" : "Inactive"}</span>
              </div>
              <p className="mt-3 min-h-10 text-sm leading-6 text-muted-foreground">{department.description || "No description saved."}</p>
              <div className="mt-4 flex justify-end gap-2 border-t border-border pt-4">
                <Button type="button" size="sm" variant="outline" onClick={() => openEdit(department)}><Pencil /> Edit</Button>
                <Button type="button" size="sm" variant="ghost" disabled={updateMutation.isPending} onClick={() => toggleActive(department)}>{department.isActive ? "Deactivate" : "Activate"}</Button>
              </div>
            </div>
          </article>)}
        </div>
      )}
      <p className="text-xs text-muted-foreground">The current backend does not provide a department DELETE endpoint, so no local-only delete action is shown. Add the department image URL returned by ImgBB when creating a record.</p>
    </div>
  );
}
