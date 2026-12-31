"use client";

import { useEffect, useState } from "react";
import { DisplayPrice } from "@/components/display-price";
import { fetchQuote } from "@/lib/checkout";
import type { QuotePlan } from "@/lib/payment-plans";

/** "Or ₦40,000 today, then 2 payments", for the plan that asks for the least today. Nothing when there is no plan. */
export function PlanTeaser({ variantId }: { variantId: string }) {
  const [found, setFound] = useState<{ variantId: string; plan?: QuotePlan }>();

  useEffect(() => {
    let stale = false;
    fetchQuote({ lines: [{ variantId, quantity: 1 }] })
      .then(({ plans }) => {
        if (stale) return;
        const [plan] = plans
          .filter((p) => p.payments.length > 1)
          .sort((a, b) => a.payments[0].amountKobo - b.payments[0].amountKobo);
        setFound({ variantId, plan });
      })
      // Checkout still offers the plans.
      .catch(() => {});
    return () => {
      stale = true;
    };
  }, [variantId]);

  const plan = found?.variantId === variantId ? found.plan : undefined;
  if (!plan) return null;
  const later = plan.payments.length - 1;
  return (
    <p className="mt-1 text-sm text-stone-600">
      Or <DisplayPrice kobo={plan.payments[0].amountKobo} /> today, then {later}{" "}
      {later === 1 ? "payment" : "payments"}
    </p>
  );
}
