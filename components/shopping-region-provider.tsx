"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_SHOPPING_REGION_ID,
  getShoppingRegion,
  SHOPPING_REGION_STORAGE_KEY,
  type ShoppingRegion,
  type ShoppingRegionId,
} from "@/lib/shopping-region";
import type { FxPerNgn } from "@/lib/money";
import { formatKoboFrom, formatKoboInCurrency } from "@/lib/money";
import { FALLBACK_FX_PER_NGN } from "@/lib/fx-fallback";

type ShoppingRegionContextValue = {
  region: ShoppingRegion;
  currency: string;
  perNgn: FxPerNgn;
  fxAsOf: string | null;
  fxLoading: boolean;
  setRegionId: (id: ShoppingRegionId) => void;
  formatKobo: (kobo: number) => string;
  formatKoboFrom: (kobo: number) => string;
  isBrowseCurrency: boolean;
};

const ShoppingRegionContext = createContext<ShoppingRegionContextValue | null>(
  null,
);

function readStoredRegionId(): ShoppingRegionId {
  if (typeof window === "undefined") return DEFAULT_SHOPPING_REGION_ID;
  try {
    const raw = localStorage.getItem(SHOPPING_REGION_STORAGE_KEY);
    if (!raw) return DEFAULT_SHOPPING_REGION_ID;
    const region = getShoppingRegion(raw as ShoppingRegionId);
    return region?.id ?? DEFAULT_SHOPPING_REGION_ID;
  } catch {
    return DEFAULT_SHOPPING_REGION_ID;
  }
}

export function ShoppingRegionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [regionId, setRegionIdState] = useState<ShoppingRegionId>(
    DEFAULT_SHOPPING_REGION_ID,
  );
  const [perNgn, setPerNgn] = useState<FxPerNgn>(FALLBACK_FX_PER_NGN);
  const [fxAsOf, setFxAsOf] = useState<string | null>(null);
  const [fxLoading, setFxLoading] = useState(true);

  useEffect(() => {
    setRegionIdState(readStoredRegionId());
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/fx")
      .then((r) => r.json())
      .then((data: { perNgn?: FxPerNgn; asOf?: string | null }) => {
        if (cancelled) return;
        if (data.perNgn) setPerNgn(data.perNgn);
        setFxAsOf(data.asOf ?? null);
      })
      .catch(() => {
        if (!cancelled) setPerNgn(FALLBACK_FX_PER_NGN);
      })
      .finally(() => {
        if (!cancelled) setFxLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setRegionId = useCallback((id: ShoppingRegionId) => {
    setRegionIdState(id);
    try {
      localStorage.setItem(SHOPPING_REGION_STORAGE_KEY, id);
    } catch {
      /* ignore */
    }
  }, []);

  const region = useMemo(
    () => getShoppingRegion(regionId) ?? getShoppingRegion(DEFAULT_SHOPPING_REGION_ID)!,
    [regionId],
  );

  const currency = region.currency;
  const isBrowseCurrency = currency !== "NGN";

  const formatKobo = useCallback(
    (kobo: number) => formatKoboInCurrency(kobo, currency, perNgn),
    [currency, perNgn],
  );

  const formatKoboFromPrice = useCallback(
    (kobo: number) => formatKoboFrom(kobo, currency, perNgn),
    [currency, perNgn],
  );

  const value = useMemo(
    (): ShoppingRegionContextValue => ({
      region,
      currency,
      perNgn,
      fxAsOf,
      fxLoading,
      setRegionId,
      formatKobo,
      formatKoboFrom: formatKoboFromPrice,
      isBrowseCurrency,
    }),
    [
      region,
      currency,
      perNgn,
      fxAsOf,
      fxLoading,
      setRegionId,
      formatKobo,
      formatKoboFromPrice,
      isBrowseCurrency,
    ],
  );

  return (
    <ShoppingRegionContext.Provider value={value}>
      {children}
    </ShoppingRegionContext.Provider>
  );
}

export function useShoppingRegion(): ShoppingRegionContextValue {
  const ctx = useContext(ShoppingRegionContext);
  if (!ctx) {
    throw new Error("useShoppingRegion must be used within ShoppingRegionProvider");
  }
  return ctx;
}