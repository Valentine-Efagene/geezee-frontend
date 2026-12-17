import type { FxPerNgn } from "@/lib/money";

/** Used when the FX API is unreachable; ~₦1,550 per USD. */
export const DEFAULT_NGN_PER_USD = 1550;

export function buildFxPerNgn(
  ngnPerUsd: number,
  usdToCurrency: Record<string, number>,
): FxPerNgn {
  const perNgn: FxPerNgn = { NGN: 1 };
  if (ngnPerUsd <= 0) return perNgn;
  perNgn.USD = 1 / ngnPerUsd;
  for (const [code, perUsd] of Object.entries(usdToCurrency)) {
    perNgn[code] = perUsd / ngnPerUsd;
  }
  return perNgn;
}

export const FALLBACK_USD_RATES = {
  USD: 1,
  GBP: 0.76,
  EUR: 0.91,
  CAD: 1.42,
  AUD: 1.5,
  ZAR: 17.3,
  AED: 1 / 3.67,
};

export const FALLBACK_FX_PER_NGN: FxPerNgn = buildFxPerNgn(
  DEFAULT_NGN_PER_USD,
  FALLBACK_USD_RATES,
);