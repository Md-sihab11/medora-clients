"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Activity, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with live React Query hooks.
 */
type Department = {
  id: string;
  name: string;
  slug: string;
  description: string;
  specialistCount: number;
  isActive: boolean;
};

const SAMPLE_DEPARTMENTS: Department[] = [
  {
    id: "DEP-01",
    name: "Cardiology",
    slug: "cardiology",
    description: "Heart and vascular care — hypertension, arrhythmia and interventional cardiology.",
    specialistCount: 14,
    isActive: true,
  },
  {
    id: "DEP-02",
    name: "Neurology",
    slug: "neurology",
    description: "Stroke, epilepsy and headache disorders with adult neurology specialists.",
    specialistCount: 9,
    isActive: true,
  },
  {
    id: "DEP-03",
    name: "Pediatrics",
    slug: "pediatrics",
    description: "Newborn to adolescent care, vaccination schedules and childhood nutrition.",
    specialistCount: 12,
    isActive: true,
  },
  {
    id: "DEP-04",
    name: "Dermatology",
    slug: "dermatology",
    description: "Skin, hair and nail conditions including acne, eczema and dermatitis.",
    specialistCount: 7,
    isActive: false,
  },
  {
    id: "DEP-05",
    name: "Orthopedics",
    slug: "orthopedics",
    description: "Bone, joint and sports-injury treatment with physiotherapy referrals.",
    specialistCount: 8,
    isActive: true,
  },
  {
    id: "DEP-06",
    name: "Gynecology & Obstetrics",
    slug: "gynecology-obstetrics",
    description: "Women's health, antenatal care and high-risk pregnancy management.",
    specialistCount: 11,
    isActive: true,
  },
];

const departmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Department name must be at least 2 characters")
    .max(60),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only"),
  description: z.string().trim().max(300, "Keep the description under 300 characters"),
  isActive: z.boolean(),
});

type DepartmentValues = z.infer<typeof departmentSchema>;

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type FormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Department | null;
  onSubmit: (values: DepartmentValues) => void;
};

function DepartmentFormDialog({ open, onOpenChange, initial, onSubmit }: FormDialogProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<DepartmentValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      isActive: true,
    },
  });

  const nameValue = watch("name");
  const activeValue = watch("isActive");

  useEffect(() => {
    if (open) {
      reset(
        initial
          ? {
              name: initial.name,
              slug: initial.slug,
              description: initial.description,
              isActive: initial.isActive,
            }
          : { name: "", slug: "", description: "", isActive: true }
      );
    }
  }, [open, initial, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {initial ? "Edit department" : "Add department"}
          </DialogTitle>
          <DialogDescription>
            {initial
              ? "Update the catalogue entry — the slug is used in public URLs."
              : "New departments appear in search filters once activated."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="dept-name">Department name</Label>
            <Input
              id="dept-name"
              placeholder="e.g. Endocrinology"
              aria-invalid={Boolean(errors.name)}
              {...register("name", {
                onChange: (event: ChangeEvent<HTMLInputElement>) => {
                  if (!initial && !watch("slug")) {
                    setValue("slug", slugify(event.target.value), {
                      shouldValidate: true,
                    });
                  }
                },
              })}
            />
            {errors.name ? (
              <p className="text-xs font-semibold text-destructive">
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dept-slug">Slug</Label>
            <Input
              id="dept-slug"
              placeholder="endocrinology"
              className="font-mono"
              aria-invalid={Boolean(errors.slug)}
              {...register("slug")}
            />
            {errors.slug ? (
              <p className="text-xs font-semibold text-destructive">
                {errors.slug.message}
              </p>
            ) : (
              nameValue ? (
                <p className="text-xs text-muted-foreground">
                  Auto-generated — edit it if you need a shorter URL.
                </p>
              ) : null
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dept-description">Description</Label>
            <Textarea
              id="dept-description"
              placeholder="One or two sentences shown to patients when they browse this department."
              className="min-h-20"
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
            />
            {errors.description ? (
              <p className="text-xs font-semibold text-destructive">
                {errors.description.message}
              </p>
            ) : null}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border p-3">
            <Checkbox
              checked={activeValue}
              onCheckedChange={(checked) =>
                setValue("isActive", checked, { shouldValidate: true })
              }
            />
            <span>
              <span className="block text-sm font-bold text-foreground">
                Active
              </span>
              <span className="block text-xs text-muted-foreground">
                Active departments are visible to patients when booking.
              </span>
            </span>
          </label>

          <DialogFooter className="-mx-4 -mb-4 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {initial ? "Save changes" : "Add department"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState(SAMPLE_DEPARTMENTS);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [deleting, setDeleting] = useState<Department | null>(null);

  function handleSubmit(values: DepartmentValues) {
    if (editing) {
      setDepartments((prev) =>
        prev.map((dep) => (dep.id === editing.id ? { ...dep, ...values } : dep))
      );
      toast.success(`${values.name} updated`, {
        description: "Catalogue changes are live immediately.",
      });
    } else {
      setDepartments((prev) => [
        ...prev,
        {
          id: `DEP-${String(prev.length + 1).padStart(2, "0")}-${Date.now()}`,
          specialistCount: 0,
          ...values,
        },
      ]);
      toast.success(`${values.name} added`, {
        description: "Doctors can now be assigned to this department.",
      });
    }
    setFormOpen(false);
    setEditing(null);
  }

  function handleToggle(department: Department) {
    const next = !department.isActive;
    setDepartments((prev) =>
      prev.map((dep) =>
        dep.id === department.id ? { ...dep, isActive: next } : dep
      )
    );
    toast.success(
      `${department.name} ${next ? "activated" : "deactivated"}`,
      next
        ? { description: "Patients can now filter by this department." }
        : { description: "Hidden from patient-facing filters." }
    );
  }

  function handleDelete() {
    if (!deleting) return;
    setDepartments((prev) => prev.filter((dep) => dep.id !== deleting.id));
    toast.success(`${deleting.name} deleted`, {
      description: "Historical appointments keep their department label.",
    });
    setDeleting(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments"
        description="The speciality catalogue behind every doctor profile and booking filter."
        actions={
          <Button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus />
            Add department
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {departments.map((department) => (
          <article
            key={department.id}
            className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Activity className="size-5" />
              </span>

              {/* Active toggle */}
              <button
                type="button"
                role="switch"
                aria-checked={department.isActive}
                aria-label={`${department.isActive ? "Deactivate" : "Activate"} ${department.name}`}
                onClick={() => handleToggle(department)}
                className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
                  department.isActive
                    ? "border-primary bg-primary"
                    : "border-border bg-muted"
                }`}
              >
                <span
                  className={`absolute top-0.5 size-4.5 rounded-full bg-background shadow-sm transition-all ${
                    department.isActive ? "left-6" : "left-0.5"
                  }`}
                />
              </button>
            </div>

            <h2 className="mt-4 text-base font-extrabold text-foreground">
              {department.name}
            </h2>
            <p className="mt-1 font-mono text-xs font-semibold text-primary">
              /{department.slug}
            </p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {department.description}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
              <span className="rounded-full bg-muted px-2.5 py-1">
                {department.specialistCount} specialist
                {department.specialistCount === 1 ? "" : "s"}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 ${
                  department.isActive
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-500/10 dark:text-slate-300"
                }`}
              >
                {department.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <div className="mt-5 flex flex-1 items-end justify-end gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditing(department);
                  setFormOpen(true);
                }}
              >
                <Pencil />
                Edit
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setDeleting(department)}
              >
                <Trash2 />
                Delete
              </Button>
            </div>
          </article>
        ))}
      </div>

      <DepartmentFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        initial={editing}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title={`Delete ${deleting?.name ?? ""}?`}
        description={`${deleting?.name ?? "This department"} will be removed from the catalogue. Doctors assigned to it will need a new department before accepting bookings.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
