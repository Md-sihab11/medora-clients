import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Baby,
  Bone,
  Brain,
  HeartPulse,
  Sparkles,
  Stethoscope,
  Syringe,
  type LucideIcon,
} from "lucide-react";
import { serverGet } from "@/lib/server-api";
import type { Department } from "@/lib/types";
import { SectionHeading } from "@/components/shared/section-heading";

export const metadata: Metadata = {
  title: "Departments & Specialties",
  description:
    "Browse Medora's clinical departments — cardiology, neurology, pediatrics, dermatology, orthopedics and general medicine.",
};

const ICONS: { match: RegExp; icon: LucideIcon; tint: string }[] = [
  { match: /cardio|heart/i, icon: HeartPulse, tint: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400" },
  { match: /neuro|brain/i, icon: Brain, tint: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400" },
  { match: /pediatr|child|baby/i, icon: Baby, tint: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400" },
  { match: /dermat|skin/i, icon: Sparkles, tint: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" },
  { match: /ortho|bone|joint/i, icon: Bone, tint: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" },
  { match: /gynae|obstet|women/i, icon: Syringe, tint: "bg-pink-50 text-pink-600 dark:bg-pink-500/10 dark:text-pink-400" },
];

function resolveIcon(department: Department): { icon: LucideIcon; tint: string } {
  const found = ICONS.find((entry) =>
    entry.match.test(`${department.name} ${department.slug}`)
  );
  return found ?? { icon: Stethoscope, tint: "bg-primary/10 text-primary" };
}

function fallbackDepartments(): Department[] {
  return [
    { id: "cardiology", name: "Cardiology", slug: "cardiology", description: "Heart and vascular care", isActive: true },
    { id: "neurology", name: "Neurology", slug: "neurology", description: "Brain and nervous system", isActive: true },
    { id: "pediatrics", name: "Pediatrics", slug: "pediatrics", description: "Infant and child health", isActive: true },
    { id: "dermatology", name: "Dermatology", slug: "dermatology", description: "Skin, hair and nail care", isActive: true },
    { id: "orthopedics", name: "Orthopedics", slug: "orthopedics", description: "Bones, joints and mobility", isActive: true },
    { id: "general-medicine", name: "General Medicine", slug: "general-medicine", description: "Everyday health concerns", isActive: true },
  ];
}

async function DepartmentCatalogue() {
  const result = await serverGet<Department[]>("/api/departments");
  const departments = (result.data ?? []).filter((department) => department.isActive);
  const visible = departments.length > 0 ? departments : fallbackDepartments();

  const counts = await Promise.all(
    departments.length > 0
      ? visible.map((department) =>
          serverGet<unknown[]>(`/api/doctors?departmentId=${department.id}&limit=1`)
        )
      : []
  );

  if (visible.length === 0) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-dashed border-border bg-card p-12 text-center">
        <h2 className="text-lg font-bold text-foreground">
          Departments are being configured
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Our administrators are still publishing clinical departments. Please
          check back shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {visible.map((department, index) => {
        const { icon: Icon, tint } = resolveIcon(department);
        const count = counts[index]?.meta?.total;

        return (
          <Link
            key={department.id}
            href={`/doctors?departmentId=${department.id}`}
            className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5"
          >
            <div className="flex items-start justify-between gap-3">
              <span className={`flex size-14 items-center justify-center rounded-2xl ${tint}`}>
                <Icon className="size-7" strokeWidth={1.9} />
              </span>
              <ArrowRight className="size-5 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
            </div>

            <h2 className="mt-5 text-lg font-bold text-foreground">
              {department.name}
            </h2>

            <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
              {department.description ||
                "Specialist consultations with verified practitioners."}
            </p>

            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="text-xs font-bold text-primary">
                {typeof count === "number"
                  ? `${count} ${count === 1 ? "specialist" : "specialists"}`
                  : "View specialists"}
              </span>
              <span className="text-xs font-semibold text-muted-foreground transition group-hover:text-primary">
                Explore →
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function DepartmentCatalogueFallback() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-56 animate-pulse rounded-2xl border border-border bg-card"
        />
      ))}
    </div>
  );
}

export default function DepartmentsPage() {
  return (
    <>
      <section className="border-b border-border bg-[var(--brand-tint)] dark:bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card px-4 py-2 text-xs font-bold text-primary">
            Browse by department
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-[var(--brand-ink)] sm:text-5xl dark:text-foreground">
            Clinical departments & specialties
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            Pick a specialty to see verified specialists, their consultation
            fees and open slots.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <Suspense fallback={<DepartmentCatalogueFallback />}>
          <DepartmentCatalogue />
        </Suspense>

        <div className="mt-14">
          <SectionHeading
            eyebrow="Need direction?"
            title="Let the AI assistant choose for you"
            description="Describe your symptoms in plain language and get a department recommendation plus matching specialists."
          />
          <div className="mt-6 flex justify-center">
            <Link
              href="/ai-assistant"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
            >
              Open AI Health Assistant
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
