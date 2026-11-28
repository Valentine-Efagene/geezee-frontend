import { fetchWithResumeRetry } from "@/lib/api-resilience";

/** Retry server fetches when the API cold-starts or returns transient 5xx. */
export async function fetchCatalogJson<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetchWithResumeRetry(url, init);
  if (!res.ok) {
    throw new Error(`Catalog request failed: ${res.status}`);
  }
  return (await res.json()) as T;
}