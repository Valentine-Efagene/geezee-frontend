const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

const DIVS: { amount: number; unit: Intl.RelativeTimeFormatUnit }[] = [
  { amount: 60, unit: "second" },
  { amount: 60, unit: "minute" },
  { amount: 24, unit: "hour" },
  { amount: 7, unit: "day" },
  { amount: 4.34524, unit: "week" },
  { amount: 12, unit: "month" },
  { amount: Number.POSITIVE_INFINITY, unit: "year" },
];

export function formatRelativeTime(iso: string, now = Date.now()): string {
  const then = new Date(iso).getTime();
  let delta = (then - now) / 1000;
  for (const { amount, unit } of DIVS) {
    if (Math.abs(delta) < amount) {
      return rtf.format(Math.round(delta), unit);
    }
    delta /= amount;
  }
  return rtf.format(Math.round(delta), "year");
}

export function formatLongDate(date = new Date()): string {
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Africa/Lagos",
  });
}

export function timeGreeting(name: string): string {
  const h = new Date().getHours();
  const bit =
    h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return `${bit}, ${name}.`;
}