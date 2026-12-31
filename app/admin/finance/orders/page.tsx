"use client";

import { PlainLink } from "@/components/ui/plain-link";
import { useEffect, useState } from "react";
import { FinancePageHeader } from "@/components/admin/finance/finance-page-header";
import { fetchPaidOrders, formatKobo, type PaidOrderRow } from "@/lib/admin-finance";
import { deliveryLabel } from "@/lib/delivery";
import { formatLagosDateTime } from "@/lib/lagos-time";
import { cn } from "@/lib/cn";
import { FinanceOrdersTableSkeleton } from "@/components/ui/skeleton-layouts";

export default function FinanceOrdersPage() {
  const [orders, setOrders] = useState<PaidOrderRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchPaidOrders()
      .then(setOrders)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Failed to load orders"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto min-w-0 max-w-6xl space-y-6">
      <FinancePageHeader
        section="Orders"
        title="Orders"
        description="Paid orders, what has gone back to the customer, and what can still be refunded. Open an order to see how its money adds up."
      />
      {error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : null}
      {loading ? (
        <FinanceOrdersTableSkeleton />
      ) : (
      <div className="overflow-hidden rounded-none border border-stone-200 bg-white">
        <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
          <h2 className="text-sm font-medium text-stone-900">Paid orders</h2>
          <span className="text-xs text-stone-500">{orders.length} {orders.length === 1 ? "order" : "orders"}
          </span>
        </div>
        <div className="relative overflow-x-auto" role="region" aria-label="Paid orders" tabIndex={0}>
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-4 py-2 font-medium">Order</th>
                <th className="px-4 py-2 font-medium">Customer</th>
                <th className="px-4 py-2 font-medium">Paid</th>
                <th className="px-4 py-2 font-medium">Total</th>
                <th className="px-4 py-2 font-medium">Refunded</th>
                <th className="px-4 py-2 font-medium">Can still refund</th>
                <th className="px-4 py-2 font-medium">Payment</th>
                <th className="px-4 py-2 font-medium">Delivery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-stone-500">
                    No paid orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((o) => {
                  const refunded =
                    o.productRefundedKobo + o.shippingRefundedKobo;
                  return (
                    <tr key={o.id} className="text-stone-800">
                      <td className="px-4 py-3">
                        <PlainLink
                          href={`/admin/orders/${o.id}`}
                          tone="emphasis"
                          className="font-mono text-xs font-semibold"
                        >
                          {o.orderNumber}
                        </PlainLink>
                        <p className="mt-1 max-w-[220px] truncate text-xs text-stone-500">
                          {o.itemsSummary || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{o.customerName}</p>
                        <p className="text-xs text-stone-500">{o.customerEmail}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-stone-600">
                        {formatLagosDateTime(o.paidAt)}
                      </td>
                      <td className="px-4 py-3">
                        {formatKobo(o.totalKobo)}
                        <p className="text-xs text-stone-500">
                          Delivery {formatKobo(o.deliveryFeeKobo)}
                        </p>
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {formatKobo(refunded)}
                        {o.restockingKeptKobo > 0 ? (
                          <p className="text-xs text-stone-500">
                            {formatKobo(o.restockingKeptKobo)} kept as restocking
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {formatKobo(o.totalRemainingKobo)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={o.refundStatus} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-stone-700">
                        {deliveryLabel(o.deliveryStatus)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}
      {!loading ? (
        <p className="text-xs text-stone-500">
          Order numbers open the order detail page.
        </p>
      ) : null}
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: PaidOrderRow["refundStatus"];
}) {
  const paid = status === "paid";
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize",
        paid
          ? "bg-emerald-50 text-emerald-800"
          : "bg-amber-50 text-amber-900",
      )}
    >
      {paid ? "Paid" : status === "refunded" ? "Refunded" : "Partial refund"}
    </span>
  );
}