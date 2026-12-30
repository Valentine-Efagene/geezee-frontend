import { ensureFreshSession } from "./auth";
import { fetchWithResumeRetry } from "@/lib/api-resilience";

import { publicApiUrl } from "@/lib/env";

const apiBase = publicApiUrl();

export class ApiHttpError extends Error {
  readonly status: number;
  /** Set by the API on the few errors a page handles in its own way. */
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "ApiHttpError";
    this.status = status;
    this.code = code;
  }
}

function parseApiErrorMessage(text: string, status: number): string {
  if (!text.trim()) {
    return status === 404 ? "Not found" : "Request failed";
  }
  try {
    const data = JSON.parse(text) as { message?: string | string[] };
    if (typeof data.message === "string") return data.message;
    if (Array.isArray(data.message)) return data.message.join(", ");
  } catch {
    // plain text body
  }
  return text;
}

function parseApiErrorCode(text: string): string | undefined {
  try {
    return (JSON.parse(text) as { code?: string }).code;
  } catch {
    return undefined;
  }
}

/** Unauthenticated API calls (storefront); no session refresh or auth headers. */
export async function publicApiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetchWithResumeRetry(`${apiBase}${path}`, {
    ...init,
    headers,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new ApiHttpError(
      res.status,
      parseApiErrorMessage(text, res.status),
      parseApiErrorCode(text),
    );
  }
  if (res.status === 204 || res.headers.get("content-length") === "0") {
    return undefined as T;
  }
  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

const SECURITY_PAGE = "/settings/security";

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const session = await ensureFreshSession();
  const headers = new Headers(init.headers);
  if (session?.accessToken) {
    headers.set("Authorization", `Bearer ${session.accessToken}`);
  }
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetchWithResumeRetry(`${apiBase}${path}`, { ...init, headers });
  if (!res.ok) {
    const text = await res.text();
    if (parseApiErrorCode(text) === "SECOND_FACTOR_REQUIRED") {
      window.location.replace(SECURITY_PAGE);
      // Leaves the page on its skeleton while the browser moves on.
      return new Promise<T>(() => {});
    }
    throw new ApiHttpError(
      res.status,
      parseApiErrorMessage(text, res.status),
      parseApiErrorCode(text),
    );
  }
  if (res.status === 204 || res.headers.get("content-length") === "0") {
    return undefined as T;
  }
  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}
