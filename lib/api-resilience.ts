const DEFAULT_ATTEMPTS = 4;
const BASE_DELAY_MS = 1500;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function shouldRetryResponse(res: Response): boolean {
  return res.status === 503 || res.status === 502 || res.status >= 500;
}

/** Retry fetches when Lambda or Aurora is cold (503 + Retry-After). */
export async function fetchWithResumeRetry(
  url: string,
  init?: RequestInit,
): Promise<Response> {
  let lastRes: Response | undefined;

  for (let attempt = 0; attempt < DEFAULT_ATTEMPTS; attempt++) {
    const res = await fetch(url, init);
    if (res.ok || !shouldRetryResponse(res)) {
      return res;
    }
    lastRes = res;
    const retryAfter = Number.parseInt(res.headers.get('Retry-After') ?? '', 10);
    const delay = Number.isFinite(retryAfter)
      ? retryAfter * 1000
      : BASE_DELAY_MS * (attempt + 1);
    if (attempt < DEFAULT_ATTEMPTS - 1) {
      await sleep(delay);
    }
  }

  return lastRes ?? fetch(url, init);
}