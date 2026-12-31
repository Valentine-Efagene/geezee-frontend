"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { linkButtonClassName } from "@/components/ui/button";
import { PlainLink } from "@/components/ui/plain-link";
import { DeliveriesSkeleton } from "@/components/ui/skeleton-layouts";
import { fetchSales } from "@/lib/admin-sales";
import { formatDay } from "@/lib/payment-plans";
import type { Sale, SaleState } from "@/lib/sales";

const STATES: Record<SaleState, { label: string; className: string }> = {
  draft: { label: "Draft", className: "text-stone-500" },
  scheduled: { label: "Scheduled", className: "text-amber-800" },
  live: { label: "On now", className: "text-emerald-800" },
  ended: { label: "Ended", className: "text-stone-500" },
};

export default function AdminSalesPage() {
  const [sales, setSales] = useState<Sale[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSales()
      .then(setSales)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Could not load sales"),
      );
  }, []);

  return (
    <div className="mx-auto min-w-0 max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl text-stone-900">Sales</h1>
        <Link
          href="/admin/sales/new"
          className={linkButtonClassName({ variant: "primary", size: "sm" })}
        >
          New sale
        </Link>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : !sales ? (
        <DeliveriesSkeleton />
      ) : sales.length === 0 ? (
        <p className="border border-stone-200 bg-white px-4 py-8 text-center text-sm text-stone-500">
          No sales yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {sales.map((sale) => {
            const pieces = new Set(sale.rules.map((r) => r.productId)).size;
            return (
              <li
                key={sale.id}
                className="border border-stone-200 bg-white p-4 text-sm text-stone-700"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <PlainLink
                    href={`/admin/sales/${sale.id}`}
                    tone="emphasis"
                    size="md"
                  >
                    {sale.name}
                  </PlainLink>
                  <p className={STATES[sale.state].className}>
                    {STATES[sale.state].label}
                  </p>
                </div>
                <p className="mt-1">
                  {formatDay(sale.startsOn)} to {formatDay(sale.endsOn)} ·{" "}
                  {pieces} {pieces === 1 ? "product" : "products"}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
