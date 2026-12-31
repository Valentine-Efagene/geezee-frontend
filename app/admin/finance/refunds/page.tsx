"use client";

import { PlainLink } from "@/components/ui/plain-link";
import { useCallback, useEffect, useState } from "react";
import { FinanceDateRange } from "@/components/admin/finance/finance-date-range";
import { FinancePageHeader } from "@/components/admin/finance/finance-page-header";
import { RecordRefundForm } from "@/components/admin/finance/record-refund-form";
import { RefundProgress } from "@/components/admin/finance/refund-progress";
import { useFinanceRange } from "@/components/admin/finance/use-finance-range";
import {
  fetchRefundList,
  formatKobo,
  type RefundListRow,
} from "@/lib/admin-finance";
import { formatLagosDateTime } from "@/lib/lagos-time";
import { FinanceOrdersTableSkeleton } from "@/components/ui/skeleton-layouts";

export default function FinanceRefundsPage() {
  const rangeCtl = useFinanceRange("all");
  const [refunds, setRefunds] = useState<RefundListRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRefunds(await fetchRefundList(rangeCtl.range));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load refunds");
    } finally {
      setLoading(false);
    }
  }, [rangeCtl.range]);

  useEffect(() => {
    void load();
  }, [load]);

  const totalRefunded = refunds
    .filter((r) => r.status === "processed")
    .reduce((s, r) => s + r.productRefundKobo + r.shippingRefundKobo, 0);

  const totalKept = refunds.reduce((s, r) => s + r.restockingKeptKobo, 0);

  return (
    <div className="mx-auto min-w-0 max-w-6xl space-y-6">
      <FinancePageHeader
        section="Refunds"
        title="Refunds"
        description="Refunds are sent through Paystack. One reaches the books only when Paystack confirms the money has gone back to the customer. It then comes out of the money Paystack holds for you, not your bank."
      />
      <FinanceDateRange
        rangePreset={rangeCtl.rangePreset}
        fromDate={rangeCtl.fromDate}
        toDate={rangeCtl.toDate}
        onMonth={rangeCtl.selectMonth}
        onAll={rangeCtl.selectAll}
        onFromChange={rangeCtl.setFromDate}
        onToChange={rangeCtl.setToDate}
        onCustomFrom={() => rangeCtl.setRangePreset("custom")}
        onCustomTo={() => rangeCtl.setRangePreset("custom")}
      />
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 rounded-none border border-stone-200 bg-white">
          {loading ? (
            <FinanceOrdersTableSkeleton />
          ) : (
          <>
          <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
            <h2 className="text-sm font-medium text-stone-900">
              All refunds
            </h2>
            <span className="text-xs text-stone-500">
              {refunds.length} refund{refunds.length === 1 ? "" : "s"} ·{" "}
              {formatKobo(totalRefunded)} refunded
              {totalKept > 0
                ? ` · ${formatKobo(totalKept)} kept as restocking`
                : null}
            </span>
          </div>
          <div className="relative overflow-x-auto" role="region" aria-label="Refunds" tabIndex={0}>
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Date</th>
                  <th className="px-4 py-2 font-medium">Order</th>
                  <th className="px-4 py-2 font-medium">Note</th>
                  <th className="px-4 py-2 font-medium">Product</th>
                  <th className="px-4 py-2 font-medium">Shipping</th>
                  <th className="px-4 py-2 font-medium">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {refunds.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-stone-500"
                    >
                      No refunds in this period.
                    </td>
                  </tr>
                ) : (
                  refunds.map((r) => (
                    <tr key={r.id}>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-stone-600">
                        {formatLagosDateTime(r.processedAt ?? r.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <PlainLink
                          href={`/admin/orders/${r.orderId}`}
                          tone="emphasis"
                          className="font-mono text-xs font-semibold"
                        >
                          {r.orderNumber}
                        </PlainLink>
                        <p className="text-xs text-stone-500">{r.customerName}</p>
                      </td>
                      <td className="max-w-[140px] truncate px-4 py-3 text-stone-600">
                        {r.note || "—"}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {formatKobo(r.productRefundKobo)}
                        {r.restockingKeptKobo > 0 ? (
                          <p className="max-w-24 text-xs text-stone-500">
                            {formatKobo(r.restockingKeptKobo)} kept as restocking
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {formatKobo(r.shippingRefundKobo)}
                      </td>
                      <td className="px-4 py-3">
                        <RefundProgress status={r.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          </>
          )}
        </div>
        <RecordRefundForm onRecorded={() => void load()} />
      </div>
    </div>
  );
}