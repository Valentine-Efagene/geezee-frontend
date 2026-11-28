const DEFAULT_ATTEMPTS = 4;
const BASE_DELAY_MS = 1500;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Retry server fetches when the API cold-starts or Aurora is resuming. */
export async function fetchCatalogJson<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt < DEFAULT_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, init);
      if (res.ok) {
        return (await res.json()) as T;
      }
      if (res.status >= 500 && attempt < DEFAULT_ATTEMPTS - 1) {
        await sleep(BASE_DELAY_MS * (attempt + 1));
        continue;
      }
      throw new Error(`Catalog request failed: ${res.status}`);
    } catch (error) {
      lastError = error;
      if (attempt < DEFAULT_ATTEMPTS - 1) {
        await sleep(BASE_DELAY_MS * (attempt + 1));
        continue;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Catalog request failed");
}