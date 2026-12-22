import Link from "next/link";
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

const ICONS: { match: RegExp; icon: LucideIcon; tint: string }[] = [
  { match: /cardio|heart/i, icon: HeartPulse, tint: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400" },
  { match: /neuro|brain/i, icon: Brain, tint: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400" },
  { match: /pediatr|child|baby/i, icon: Baby, tint: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400" },
  { match: /dermat|skin/i, icon: Sparkles, tint: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" },
  { match: /ortho|bone|joint/i, icon: Bone, tint: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" },
  { match: /gynae|obstet|women/i, icon: Syringe, tint: "bg-pink-50 text-pink-600 dark:bg-pink-500/10 dark:text-pink-400" },
];

function resolveIcon(department: Department): { icon: LucideIcon; tint: string } {
  const haystack = `${department.name} ${department.slug}`;
  const found = ICONS.find((entry) => entry.match.test(haystack));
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

async function DepartmentGrid() {
  const result = await serverGet<Department[]>("/api/departments");
  const departments = (result.data ?? []).filter((d) => d.isActive);

  // Show a sensible set even before the seed data lands.
  const visible = departments.length > 0 ? departments.slice(0, 8) : fallbackDepartments();

  const counts = await Promise.all(
    departments.length > 0
      ? visible.map((department) =>
          serverGet<unknown[]>(`/api/doctors?departmentId=${department.id}&limit=1`)
        )
      : []
  );

  return (
    <section className="border-y border-border bg-[var(--brand-tint)] py-16 sm:py-20 dark:bg-muted/40">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Browse by department"
          title="Find the right specialty, faster"
          description="Six core specialties covering routine check-ups, chronic conditions and urgent referrals."
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((department, index) => {
            const { icon: Icon, tint } = resolveIcon(department);
            const count = counts[index]?.meta?.total;

            return (
              <Link
                key={department.id}
                href={`/doctors?departmentId=${department.id}`}
                className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
              >
                <span className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${tint}`}>
                  <Icon className="size-7" strokeWidth={1.9} />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-base font-bold text-foreground">
                      {department.name}
                    </h3>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
                  </div>

                  <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                    {department.description || "Specialist consultations"}
                  </p>

                  {typeof count === "number" ? (
                    <p className="mt-1.5 text-xs font-bold text-primary">
                      {count} {count === 1 ? "specialist" : "specialists"}
                    </p>
                  ) : null}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function DepartmentGridFallback() {
  return (
    <section className="border-y border-border bg-[var(--brand-tint)] py-16 sm:py-20 dark:bg-muted/40">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto h-10 w-72 rounded-lg bg-muted" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export { DepartmentGrid, DepartmentGridFallback };
