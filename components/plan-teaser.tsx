"use client";

import { DisplayPrice } from "@/components/display-price";
import { usePlans } from "@/lib/use-plans";

/** "Or ₦40,000 today, then 2 payments", for the plan that asks for the least today. Nothing when there is no plan. */
export function PlanTeaser({
  variantId,
  priceKobo,
}: {
  variantId: string;
  /** For paying in full. A sale can be for that alone. */
  priceKobo: number;
}) {
  const plan = usePlans(variantId)?.find((p) => p.payments.length > 1);
  if (!plan) return null;
  const later = plan.payments.length - 1;
  return (
    <p className="mt-1 text-sm text-stone-600">
      Or <DisplayPrice kobo={plan.payments[0].amountKobo} /> today, then {later}{" "}
      {later === 1 ? "payment" : "payments"}
      {plan.subtotalKobo === priceKobo ? null : (
        <>
          {" "}
          (<DisplayPrice kobo={plan.subtotalKobo} /> in all)
        </>
      )}
    </p>
  );
}
