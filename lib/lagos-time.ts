const LAGOS_OFFSET_MS = 60 * 60 * 1000;

function lagosParts(date: Date): { year: number; month: number; day: number } {
  const shifted = new Date(date.getTime() + LAGOS_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
  };
}

export function startOfLagosDay(date = new Date()): Date {
  const { year, month, day } = lagosParts(date);
  return new Date(Date.UTC(year, month, day) - LAGOS_OFFSET_MS);
}

export function endOfLagosDay(date = new Date()): Date {
  return new Date(startOfLagosDay(date).getTime() + 86_400_000 - 1);
}

export function startOfLagosMonth(date = new Date()): Date {
  const { year, month } = lagosParts(date);
  return new Date(Date.UTC(year, month, 1) - LAGOS_OFFSET_MS);
}

export function formatLagosDateInput(date = new Date()): string {
  const { year, month, day } = lagosParts(date);
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export function parseLagosDateInput(value: string): Date {
  const [y, m, d] = value.split("-").map((n) => Number(n));
  return new Date(Date.UTC(y, m - 1, d) - LAGOS_OFFSET_MS);
}

/** "1 Dec, 9:05 am", for tight spaces. */
export function formatLagosShort(iso: string): string {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** "1 Dec 2026" */
export function formatLagosDate(iso: string): string {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    dateStyle: "medium",
  }).format(new Date(iso));
}

export function formatLagosDateTime(iso: string | Date): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}