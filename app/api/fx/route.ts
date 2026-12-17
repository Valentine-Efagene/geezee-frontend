import { NextResponse } from "next/server";
import {
  buildFxPerNgn,
  DEFAULT_NGN_PER_USD,
  FALLBACK_USD_RATES,
} from "@/lib/fx-fallback";

const FRANKFURTER =
  "https://api.frankfurter.app/latest?from=USD&to=GBP,EUR,CAD,AUD,ZAR";

const AED_PER_USD = 1 / 3.67;

export const revalidate = 86400;

function parseNgnPerUsd(): number {
  const raw = process.env.NGN_PER_USD;
  if (!raw) return DEFAULT_NGN_PER_USD;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_NGN_PER_USD;
}

export async function GET() {
  const ngnPerUsd = parseNgnPerUsd();
  try {
    const res = await fetch(FRANKFURTER, { next: { revalidate: 86400 } });
    if (!res.ok) throw new Error(`FX ${res.status}`);
    const body = (await res.json()) as {
      date?: string;
      rates: Record<string, number>;
    };
    const usdToCurrency = { ...body.rates, USD: 1, AED: AED_PER_USD };
    const perNgn = buildFxPerNgn(ngnPerUsd, usdToCurrency);
    return NextResponse.json({
      perNgn,
      ngnPerUsd,
      asOf: body.date ?? null,
      source: "frankfurter",
    });
  } catch {
    return NextResponse.json({
      perNgn: buildFxPerNgn(ngnPerUsd, FALLBACK_USD_RATES),
      ngnPerUsd,
      asOf: null,
      source: "fallback",
    });
  }
}