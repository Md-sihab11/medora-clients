"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Building2, MapPin, Pencil, Phone, Plus, Trash2 } from "lucide-react";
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
type Clinic = {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  description: string;
  isActive: boolean;
};

const SAMPLE_CLINICS: Clinic[] = [
  {
    id: "CLN-01",
    name: "Medora Heart Centre",
    city: "Dhaka",
    address: "House 8, Road 6, Dhanmondi, Dhaka 1205",
    phone: "+880 1711-220033",
    description: "Cardiology diagnostics with echo, ECG and 24-hour Holter monitoring.",
    isActive: true,
  },
  {
    id: "CLN-02",
    name: "City Brain Clinic",
    city: "Dhaka",
    address: "Suite 402, Bay's Galleria, Gulshan Avenue, Dhaka 1212",
    phone: "+880 1812-445566",
    description: "Neurology consultations, EEG and migraine management programmes.",
    isActive: true,
  },
  {
    id: "CLN-03",
    name: "Chattogram Care Polyclinic",
    city: "Chattogram",
    address: "9 O. R. Nizam Road, Agrabad, Chattogram 4000",
    phone: "+880 1913-778899",
    description: "Multi-speciality polyclinic serving Agrabad and nearby areas.",
    isActive: true,
  },
  {
    id: "CLN-04",
    name: "Sylhet Family Health Centre",
    city: "Sylhet",
    address: "Zindabazar Main Road, Sylhet 3100",
    phone: "+880 1622-334455",
    description: "Family medicine, paediatrics and antenatal care for north-east Bangladesh.",
    isActive: false,
  },
  {
    id: "CLN-05",
    name: "Khulna Diagnostic Point",
    city: "Khulna",
    address: "Shibbari More, 12 KDA Avenue, Khulna 9000",
    phone: "+880 1744-556677",
    description: "Outpatient consultations with on-site lab and imaging services.",
    isActive: true,
  },
];

const clinicSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Clinic name must be at least 3 characters")
    .max(80),
  city: z.string().trim().min(2, "City is required").max(40),
  address: z
    .string()
    .trim()
    .min(8, "Enter a full street address")
    .max(160, "Keep the address under 160 characters"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?880\d{9,12}$|^\+?\d{7,15}$/, "Enter a valid phone number, e.g. +8801711220033"),
  description: z.string().trim().max(300, "Keep the description under 300 characters"),
  isActive: z.boolean(),
});

type ClinicValues = z.infer<typeof clinicSchema>;

type FormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Clinic | null;
  onSubmit: (values: ClinicValues) => void;
};

function ClinicFormDialog({ open, onOpenChange, initial, onSubmit }: FormDialogProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ClinicValues>({
    resolver: zodResolver(clinicSchema),
    defaultValues: {
      name: "",
      city: "",
      address: "",
      phone: "",
      description: "",
      isActive: true,
    },
  });

  const activeValue = watch("isActive");

  useEffect(() => {
    if (open) {
      reset(
        initial
          ? {
              name: initial.name,
              city: initial.city,
              address: initial.address,
              phone: initial.phone,
              description: initial.description,
              isActive: initial.isActive,
            }
          : {
              name: "",
              city: "",
              address: "",
              phone: "",
              description: "",
              isActive: true,
            }
      );
    }
  }, [open, initial, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{initial ? "Edit clinic" : "Add clinic"}</DialogTitle>
          <DialogDescription>
            {initial
              ? "Update contact details — patients see these on the clinic page."
              : "Partner clinics appear in the in-person booking flow."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="clinic-name">Clinic name</Label>
            <Input
              id="clinic-name"
              placeholder="e.g. Green Life Medical Centre"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            {errors.name ? (
              <p className="text-xs font-semibold text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="clinic-city">City</Label>
              <Input
                id="clinic-city"
                placeholder="Dhaka"
                aria-invalid={Boolean(errors.city)}
                {...register("city")}
              />
              {errors.city ? (
                <p className="text-xs font-semibold text-destructive">{errors.city.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="clinic-phone">Phone</Label>
              <Input
                id="clinic-phone"
                placeholder="+8801711220033"
                aria-invalid={Boolean(errors.phone)}
                {...register("phone")}
              />
              {errors.phone ? (
                <p className="text-xs font-semibold text-destructive">{errors.phone.message}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="clinic-address">Address</Label>
            <Input
              id="clinic-address"
              placeholder="House 12, Road 3, Gulshan, Dhaka 1212"
              aria-invalid={Boolean(errors.address)}
              {...register("address")}
            />
            {errors.address ? (
              <p className="text-xs font-semibold text-destructive">{errors.address.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="clinic-description">Description</Label>
            <Textarea
              id="clinic-description"
              placeholder="Facilities, services and anything patients should know before visiting."
              className="min-h-20"
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
            />
            {errors.description ? (
              <p className="text-xs font-semibold text-destructive">{errors.description.message}</p>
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
              <span className="block text-sm font-bold text-foreground">Active</span>
              <span className="block text-xs text-muted-foreground">
                Active clinics accept new in-person bookings.
              </span>
            </span>
          </label>

          <DialogFooter className="-mx-4 -mb-4 sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{initial ? "Save changes" : "Add clinic"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminClinicsPage() {
  const [clinics, setClinics] = useState(SAMPLE_CLINICS);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Clinic | null>(null);
  const [deleting, setDeleting] = useState<Clinic | null>(null);

  function handleSubmit(values: ClinicValues) {
    if (editing) {
      setClinics((prev) =>
        prev.map((clinic) =>
          clinic.id === editing.id ? { ...clinic, ...values } : clinic
        )
      );
      toast.success(`${values.name} updated`, {
        description: "Patients see the new details right away.",
      });
    } else {
      setClinics((prev) => [
        ...prev,
        { id: `CLN-${String(prev.length + 1).padStart(2, "0")}-${Date.now()}`, ...values },
      ]);
      toast.success(`${values.name} added`, {
        description: "Doctors can now be linked to this clinic.",
      });
    }
    setFormOpen(false);
    setEditing(null);
  }

  function handleToggle(clinic: Clinic) {
    const next = !clinic.isActive;
    setClinics((prev) =>
      prev.map((item) => (item.id === clinic.id ? { ...item, isActive: next } : item))
    );
    toast.success(`${clinic.name} ${next ? "activated" : "deactivated"}`, next
      ? { description: "In-person bookings are open again." }
      : { description: "Hidden from the booking flow." });
  }

  function handleDelete() {
    if (!deleting) return;
    setClinics((prev) => prev.filter((clinic) => clinic.id !== deleting.id));
    toast.success(`${deleting.name} deleted`, {
      description: "Past appointments keep their clinic label.",
    });
    setDeleting(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clinics"
        description="Partner facilities for in-person consultations — addresses, phones and availability."
        actions={
          <Button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus />
            Add clinic
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {clinics.map((clinic) => (
          <article
            key={clinic.id}
            className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Building2 className="size-5" />
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={clinic.isActive}
                aria-label={`${clinic.isActive ? "Deactivate" : "Activate"} ${clinic.name}`}
                onClick={() => handleToggle(clinic)}
                className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
                  clinic.isActive ? "border-primary bg-primary" : "border-border bg-muted"
                }`}
              >
                <span
                  className={`absolute top-0.5 size-4.5 rounded-full bg-background shadow-sm transition-all ${
                    clinic.isActive ? "left-6" : "left-0.5"
                  }`}
                />
              </button>
            </div>

            <h2 className="mt-4 text-base font-extrabold text-foreground">{clinic.name}</h2>

            <p className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-muted-foreground">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
              {clinic.address}
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Phone className="size-3.5 shrink-0 text-primary" />
              {clinic.phone}
            </p>

            <p className="mt-2 text-xs leading-5 text-muted-foreground">{clinic.description}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
              <span className="rounded-full bg-muted px-2.5 py-1">{clinic.city}</span>
              <span
                className={`rounded-full px-2.5 py-1 ${
                  clinic.isActive
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-500/10 dark:text-slate-300"
                }`}
              >
                {clinic.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <div className="mt-5 flex flex-1 items-end justify-end gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditing(clinic);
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
                onClick={() => setDeleting(clinic)}
              >
                <Trash2 />
                Delete
              </Button>
            </div>
          </article>
        ))}
      </div>

      <ClinicFormDialog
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
        description={`${deleting?.name ?? "This clinic"} will be removed from the booking flow. Doctors linked to it will need a new clinic location.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
