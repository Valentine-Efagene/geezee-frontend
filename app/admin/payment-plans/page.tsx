"use client";

import { useEffect, useState } from "react";
import { linkButtonClassName } from "@/components/ui/button";
import { PlainLink } from "@/components/ui/plain-link";
import { DeliveriesSkeleton } from "@/components/ui/skeleton-layouts";
import { fetchPaymentPlans } from "@/lib/admin-payment-plans";
import { formatPercent, type PaymentPlan } from "@/lib/payment-plans";
import Link from "next/link";

function terms(plan: PaymentPlan) {
  if (plan.kind === "full") return "Always offered";
  const [first, ...rest] = plan.steps;
  const preorder = plan.kind === "preorder";
  if (rest.length === 0) return "Pre-order, paid in full at checkout";
  return `${preorder ? "Pre-order, " : ""}${formatPercent(first.percentBps)} ${preorder ? "to secure a slot" : "down"}, then ${rest
    .map((s) => `${formatPercent(s.percentBps)} on day ${s.daysAfter}`)
    .join(", ")}`;
}

export default function AdminPaymentPlansPage() {
  const [plans, setPlans] = useState<PaymentPlan[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPaymentPlans()
      .then(setPlans)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Could not load plans"),
      );
  }, []);

  return (
    <div className="mx-auto min-w-0 max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl text-stone-900">Payment plans</h1>
        <Link
          href="/admin/payment-plans/new"
          className={linkButtonClassName({ variant: "primary", size: "sm" })}
        >
          New plan
        </Link>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : !plans ? (
        <DeliveriesSkeleton />
      ) : (
        <ul className="space-y-3">
          {plans.map((plan) => (
            <li
              key={plan.id}
              className="border border-stone-200 bg-white p-4 text-sm text-stone-700"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                {plan.kind === "full" ? (
                  <p className="font-medium text-stone-900">{plan.name}</p>
                ) : (
                  <PlainLink
                    href={`/admin/payment-plans/${plan.id}`}
                    tone="emphasis"
                    size="md"
                  >
                    {plan.name}
                  </PlainLink>
                )}
                <p className={plan.active ? "text-emerald-800" : "text-stone-500"}>
                  {plan.active ? "On" : "Off"}
                </p>
              </div>
              <p className="mt-1">{terms(plan)}</p>
              {plan.kind === "full" ? null : (
                <p className="text-stone-500">
                  {plan.allProducts
                    ? "All products"
                    : `${plan.productIds.length} ${plan.productIds.length === 1 ? "product" : "products"}`}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
