export function formatNgn(kobo: number): string {
  if (!Number.isFinite(kobo)) return "No price";
  const naira = Math.round(kobo / 100);
  return `₦${naira.toLocaleString("en-NG")}`;
}

/** To the kobo, for the books: "₦108.50", "−₦90.00". */
export function formatKobo(kobo: number): string {
  const amount = (Math.abs(kobo) / 100).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${kobo < 0 ? "−" : ""}₦${amount}`;
}

/** Short enough to sit under a bar: "₦110", "₦108.50", "₦93.5k", "₦1.2m". */
export function formatShortKobo(kobo: number): string {
  const naira = Math.abs(kobo) / 100;
  const sign = kobo < 0 ? "−" : "";
  const short = (value: number) => value.toLocaleString("en-NG", { maximumFractionDigits: 1 });
  if (naira >= 999_950) return `${sign}₦${short(naira / 1_000_000)}m`;
  if (naira >= 1000) return `${sign}₦${short(naira / 1000)}k`;
  return `${sign}₦${naira.toLocaleString("en-NG", { minimumFractionDigits: naira % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
}
