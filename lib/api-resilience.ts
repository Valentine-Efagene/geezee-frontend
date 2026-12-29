const DEFAULT_ATTEMPTS = 4;
const BASE_DELAY_MS = 1500;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry fetches on transient 5xx errors. Only reads are retried by default: a write that answered 5xx may have
 * gone through, so repeating it could refund or email someone twice.
 */
export async function fetchWithResumeRetry(
  url: string,
  init?: RequestInit,
  options?: { safeToRepeat?: boolean },
): Promise<Response> {
  const method = init?.method?.toUpperCase() ?? "GET";
  const repeatable =
    options?.safeToRepeat ?? (method === "GET" || method === "HEAD");

  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, init).catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") throw error;
      // The browser's own words are "Failed to fetch".
      throw new Error("Could not reach Geezee. Check your connection and try again.");
    });
    if (res.status < 500 || !repeatable || attempt === DEFAULT_ATTEMPTS) {
      return res;
    }
    const retryAfter = Number.parseInt(res.headers.get("Retry-After") ?? "", 10);
    await sleep(
      Number.isFinite(retryAfter) ? retryAfter * 1000 : BASE_DELAY_MS * attempt,
    );
  }
}
