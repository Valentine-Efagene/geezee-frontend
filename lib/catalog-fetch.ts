import { fetchWithResumeRetry } from "@/lib/api-resilience";

export class CatalogHttpError extends Error {
  constructor(readonly status: number) {
    super(`Catalog request failed: ${status}`);
    this.name = "CatalogHttpError";
  }
}

/** Retry server fetches when the API cold-starts or returns transient 5xx. */
export async function fetchCatalogJson<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetchWithResumeRetry(url, init);
  if (!res.ok) {
    throw new CatalogHttpError(res.status);
  }
  return (await res.json()) as T;
}