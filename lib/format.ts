export function formatNgn(kobo: number): string {
  if (!Number.isFinite(kobo)) return "No price";
  const naira = Math.round(kobo / 100);
  return `₦${naira.toLocaleString("en-NG")}`;
}
