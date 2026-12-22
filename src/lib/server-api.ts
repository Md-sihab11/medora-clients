import type { ApiEnvelope, PaginationMeta } from "@/lib/api";

/**
 * Server Component data access.
 *
 * Runs inside the Next.js server, so it must use an absolute URL pointing at
 * the backend (`MEDORA_API_BASE_URL`, with `API_URL` as a local/legacy fallback). Failures never crash a page: sections render their
 * own empty/loading state instead.
 */

const API_URL = process.env.MEDORA_API_BASE_URL ?? process.env.API_URL ?? "http://localhost:5000";

export type ServerResult<T> = {
  data: T | null;
  meta: PaginationMeta | null;
  error: string | null;
};

export async function serverGet<T>(
  path: string,
  options: { revalidate?: number; cache?: RequestCache } = {}
): Promise<ServerResult<T>> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: { Accept: "application/json" },
      ...(options.revalidate !== undefined
        ? { next: { revalidate: options.revalidate } }
        : { cache: options.cache ?? "no-store" }),
    });

    if (!response.ok) {
      return { data: null, meta: null, error: `Request failed (${response.status})` };
    }

    const body = (await response.json()) as ApiEnvelope<T>;
    return { data: body.data ?? null, meta: body.meta ?? null, error: null };
  } catch {
    return { data: null, meta: null, error: "Backend unavailable" };
  }
}
