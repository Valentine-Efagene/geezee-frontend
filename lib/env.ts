/** Base URL for the Geezee API (no trailing slash). */
export function publicApiUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  return raw?.replace(/\/+$/, "") || "http://localhost:30001";
}

/** True when the build points at a real host, not localhost defaults. */
export function isPublicApiConfigured(): boolean {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw) return false;
  try {
    const host = new URL(raw).hostname;
    return host !== "localhost" && host !== "127.0.0.1";
  } catch {
    return false;
  }
}