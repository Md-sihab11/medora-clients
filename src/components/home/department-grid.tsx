import Link from "next/link";
import Image from "next/image";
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

async function DepartmentGrid() {
  const result = await serverGet<Department[]>("/api/departments");
  const departments = (result.data ?? []).filter((d) => d.isActive);

  const visible = departments.slice(0, 8);

  const counts = await Promise.all(
    visible.map((department) =>
      serverGet<unknown[]>(`/api/doctors?departmentId=${department.id}&limit=1`)
    )
  );

  return (
    <section className="border-y border-border bg-[var(--brand-tint)] py-16 sm:py-20 dark:bg-muted/40">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Browse by department"
          title="Find the right specialty, faster"
          description="Explore the departments currently published by Medora."
        />

        {result.error ? (
          <p className="mt-10 rounded-2xl border border-destructive/30 bg-card p-8 text-center text-sm text-destructive">
            Departments could not be loaded from the Medora API.
          </p>
        ) : visible.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            The backend has no active departments published yet.
          </p>
        ) : (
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
                <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-muted">
                  {department.imageUrl ? (
                    <Image
                      src={department.imageUrl}
                      alt={department.name}
                      fill
                      unoptimized
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : (
                    <span className={`flex size-full items-center justify-center ${tint}`}>
                      <Icon className="size-7" strokeWidth={1.9} />
                    </span>
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-base font-bold text-foreground">
                      {department.name}
                    </h3>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
                  </div>

                  {department.description ? (
                    <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                      {department.description}
                    </p>
                  ) : null}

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
        )}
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
