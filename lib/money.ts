import { formatNgn } from "@/lib/format";

/** Major currency units received per one Nigerian naira (not kobo). */
export type FxPerNgn = Record<string, number>;

export function formatKoboInCurrency(
  kobo: number,
  currency: string,
  perNgn: FxPerNgn,
): string {
  if (currency === "NGN" || !perNgn[currency]) {
    return formatNgn(kobo);
  }
  const naira = kobo / 100;
  const major = naira * perNgn[currency];
  const fractionDigits =
    currency === "JPY" ? 0 : major >= 1000 ? 0 : 2;
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(major);
  } catch {
    return `${currency} ${major.toFixed(2)}`;
  }
}

export function formatKoboFrom(
  kobo: number,
  currency: string,
  perNgn: FxPerNgn,
): string {
  return `From ${formatKoboInCurrency(kobo, currency, perNgn)}`;
}