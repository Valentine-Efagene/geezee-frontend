"use client";

import { useEffect, useState } from "react";
import { fetchQuote } from "@/lib/checkout";
import type { QuotePlan } from "@/lib/payment-plans";

/** The plans for one piece, smallest first payment first. Undefined while they load, or when they could not be loaded. */
export function usePlans(variantId: string | undefined, preorder = false) {
  const key = `${variantId}:${preorder}`;
  const [found, setFound] = useState<{ key: string; plans: QuotePlan[] }>();

  useEffect(() => {
    if (!variantId) return;
    let stale = false;
    fetchQuote({ lines: [{ variantId, quantity: 1 }], preorder })
      .then(({ plans }) => {
        if (stale) return;
        setFound({
          key,
          plans: plans.toSorted(
            (a, b) => a.payments[0].amountKobo - b.payments[0].amountKobo,
          ),
        });
      })
      // Checkout still offers the plans.
      .catch(() => {});
    return () => {
      stale = true;
    };
  }, [key, variantId, preorder]);

  return found?.key === key ? found.plans : undefined;
}
