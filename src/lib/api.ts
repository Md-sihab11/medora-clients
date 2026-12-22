/**
 * Shared transport helpers for the Medora API.
 *
 * The browser never talks to the backend directly: every request goes to
 * `/api/*` on this origin and is proxied by the rewrite in `next.config.ts`.
 * That keeps the JWT cookie first-party and requires zero CORS setup.
 */

export type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  pages: number;
};

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function extractMessage(body: unknown, status: number): string {
  if (body && typeof body === "object" && "message" in body) {
    const message = (body as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  if (status === 401) return "Please sign in to continue.";
  if (status === 403) return "You do not have permission to do that.";
  if (status === 404) return "The requested resource was not found.";
  if (status >= 500) return "Something went wrong on our side. Please try again.";
  return "Request failed. Please try again.";
}

/** Client-side request helper: sends cookies, unwraps the envelope. */
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(path, {
    ...options,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new ApiError(response.status, extractMessage(body, response.status));
  }

  const envelope = body as ApiEnvelope<T> | null;
  return (envelope?.data ?? (envelope as unknown as T)) as T;
}

/**
 * Like `apiFetch`, but keeps the pagination envelope so list screens can render
 * "Page 2 of 7" style controls.
 */
export async function apiList<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ items: T[]; meta: PaginationMeta | undefined }> {
  const response = await fetch(path, {
    ...options,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new ApiError(response.status, extractMessage(body, response.status));
  }

  const envelope = (body ?? {}) as ApiEnvelope<T[]>;
  return { items: envelope.data ?? [], meta: envelope.meta };
}

/** Convenience wrappers so call sites stay readable. */
export const api = {
  get: <T>(path: string) => apiFetch<T>(path),
  post: <T>(path: string, body?: unknown) =>
    apiFetch<T>(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) }),
  patch: <T>(path: string, body?: unknown) =>
    apiFetch<T>(path, { method: "PATCH", body: body === undefined ? undefined : JSON.stringify(body) }),
  delete: <T>(path: string) => apiFetch<T>(path, { method: "DELETE" }),
};
