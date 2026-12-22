"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type DepartmentOption = { id: string; name: string };

type DoctorFiltersProps = {
  departments: DepartmentOption[];
};

const MODE_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Any mode" },
  { value: "VIDEO", label: "Video call" },
  { value: "IN_PERSON", label: "In person" },
];

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "rating", label: "Top rated" },
  { value: "fee", label: "Fee: low to high" },
  { value: "experience", label: "Most experienced" },
];

const FEE_OPTIONS: { value: string; label: string }[] = [
  { value: "any", label: "Any fee" },
  { value: "0-500", label: "Under ৳500" },
  { value: "500-1000", label: "৳500 – ৳1,000" },
  { value: "1000-2000", label: "৳1,000 – ৳2,000" },
  { value: "2000-plus", label: "৳2,000 & above" },
];

const SELECT_CLASS =
  "h-11 w-full cursor-pointer rounded-lg border border-input bg-transparent px-3 text-sm font-medium text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

const FIELD_LABEL = "mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground";

/**
 * URL-driven filter bar. Every change is written to the query string with
 * `router.replace` so the results stay shareable and the back button works.
 * The search input uses a local pending state for instant typing feel,
 * debounced to the URL.
 */
export function DoctorFilters({ departments }: DoctorFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const paramQuery = searchParams.get("q") ?? "";
  const department = searchParams.get("department") ?? "";
  const mode = searchParams.get("mode") ?? "";
  const fee = searchParams.get("fee") ?? "any";
  const sort = searchParams.get("sort") ?? "rating";

  const hasActiveFilters = Boolean(
    paramQuery || department || mode || fee !== "any" || sort !== "rating"
  );

  // Stable callback for URL mutations — deps are stable hook returns.
  const apply = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(searchParams.toString());
      const isDefault =
        value === "" ||
        (key === "fee" && value === "any") ||
        (key === "sort" && value === "rating");

      if (isDefault) {
        next.delete(key);
      } else {
        next.set(key, value);
      }

      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Debounced search: local pending state so typing feels instant,
  // but the URL is the source of truth.
  const [pendingQuery, setPendingQuery] = useState(paramQuery);

  // Debounce the free-text search so we don't push a URL per keystroke.
  useEffect(() => {
    if (pendingQuery === paramQuery) return;
    const timer = setTimeout(() => apply("q", pendingQuery), 350);
    return () => clearTimeout(timer);
  }, [pendingQuery, paramQuery, apply]);

  function clearFilters() {
    router.replace(pathname, { scroll: false });
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3 pb-4">
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <SlidersHorizontal className="size-3.5 text-primary" aria-hidden="true" />
          Filters
        </span>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearFilters}
            className="h-7 rounded-full text-xs font-bold"
          >
            <RotateCcw className="size-3.5" />
            Clear filters
          </Button>
        ) : null}
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
        <div className="md:col-span-2 lg:col-span-2">
          <label htmlFor="doctor-search" className={FIELD_LABEL}>
            Search
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="doctor-search"
              type="search"
              value={pendingQuery}
              onChange={(event) => setPendingQuery(event.target.value)}
              placeholder="Name or specialty…"
              className="h-11 pl-9 pr-9"
            />
            {pendingQuery ? (
              <button
                type="button"
                onClick={() => setPendingQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-foreground transition hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div>
          <label htmlFor="filter-department" className={FIELD_LABEL}>
            Department
          </label>
          <select
            id="filter-department"
            className={SELECT_CLASS}
            value={department}
            onChange={(event) => apply("department", event.target.value)}
          >
            <option value="">All departments</option>
            {departments.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-mode" className={FIELD_LABEL}>
            Consultation
          </label>
          <select
            id="filter-mode"
            className={SELECT_CLASS}
            value={mode}
            onChange={(event) => apply("mode", event.target.value)}
          >
            {MODE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-fee" className={FIELD_LABEL}>
            Fee range
          </label>
          <select
            id="filter-fee"
            className={SELECT_CLASS}
            value={fee}
            onChange={(event) => apply("fee", event.target.value)}
          >
            {FEE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-sort" className={FIELD_LABEL}>
            Sort by
          </label>
          <select
            id="filter-sort"
            className={SELECT_CLASS}
            value={sort}
            onChange={(event) => apply("sort", event.target.value)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

export function DoctorFiltersSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="h-4 w-20 animate-pulse rounded bg-muted" />
      <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-6">
        <div className="h-[68px] animate-pulse rounded-lg bg-muted md:col-span-2 lg:col-span-2" />
        <div className="h-[68px] animate-pulse rounded-lg bg-muted" />
        <div className="h-[68px] animate-pulse rounded-lg bg-muted" />
        <div className="h-[68px] animate-pulse rounded-lg bg-muted" />
        <div className="h-[68px] animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  );
}
