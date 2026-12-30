"use client";

import { useShoppingRegion } from "@/components/shopping-region-provider";
import { cn } from "@/lib/cn";

/** Shown wherever prices are, while the shopper browses in a currency they will not be charged in. */
export function CurrencyNotice({ className }: { className?: string }) {
  const { currency, isBrowseCurrency } = useShoppingRegion();
  if (!isBrowseCurrency) return null;
  return (
    <p
      role="note"
      className={cn(
        "bg-stone-100 px-4 py-2 text-center text-xs leading-relaxed text-stone-700",
        className,
      )}
    >
      Prices in {currency} are estimates. You pay in naira (NGN), and we deliver
      within Nigeria only.
    </p>
  );
}
