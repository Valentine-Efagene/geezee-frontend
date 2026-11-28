/** Turn API JSON error bodies into a short user-facing string. */
export function formatApiError(raw: string, fallback: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  try {
    const body = JSON.parse(trimmed) as {
      message?: string | string[];
      statusCode?: number;
    };
    const msg = body.message;
    if (typeof msg === "string") return msg;
    if (Array.isArray(msg)) return msg.join(", ");
  } catch {
    /* plain text */
  }
  return trimmed.length > 200 ? `${trimmed.slice(0, 200)}…` : trimmed;
}