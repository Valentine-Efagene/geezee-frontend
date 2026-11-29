"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  endOfLagosDay,
  formatLagosDateInput,
  parseLagosDateInput,
  startOfLagosDay,
  startOfLagosMonth,
} from "@/lib/lagos-time";
import {
  createRefund,
  fetchFinanceSummary,
  fetchJournal,
  fetchPaidOrders,
  fetchRefundContext,
  formatKobo,
  parseNairaToKobo,
  syncPaystackSettlements,
  type FinanceRange,
  type FinanceSummary,
  type JournalEntry,
  type PaidOrderRow,
  type RefundContext,
} from "@/lib/admin-finance";
import { formatApiError } from "@/lib/api-error";

export default function AdminFinancePage() {
  const [summary, setSummary] = useState<FinanceSummary | null>(null);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [orders, setOrders] = useState<PaidOrderRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [refundCtx, setRefundCtx] = useState<RefundContext | null>(null);
  const [deductionPercent, setDeductionPercent] = useState("");
  const [productRefundNaira, setProductRefundNaira] = useState("");
  const [includeShipping, setIncludeShipping] = useState(false);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [syncingSettlements, setSyncingSettlements] = useState(false);
  const [settlementSyncMessage, setSettlementSyncMessage] = useState<
    string | null
  >(null);
  const [rangePreset, setRangePreset] = useState<"month" | "all" | "custom">(
    "month",
  );
  const [fromDate, setFromDate] = useState(() =>
    formatLagosDateInput(startOfLagosMonth()),
  );
  const [toDate, setToDate] = useState(() => formatLagosDateInput());

  const range = useMemo((): FinanceRange => {
    if (rangePreset === "all") {
      return { all: true, journalLimit: 100 };
    }
    return {
      from: startOfLagosDay(parseLagosDateInput(fromDate)).toISOString(),
      to: endOfLagosDay(parseLagosDateInput(toDate)).toISOString(),
    };
  }, [rangePreset, fromDate, toDate]);

  const load = useCallback(async () => {
    const [summaryRes, journalRes, ordersRes] = await Promise.allSettled([
      fetchFinanceSummary(range),
      fetchJournal(range),
      fetchPaidOrders(),
    ]);
    const errors: string[] = [];
    if (summaryRes.status === "fulfilled") {
      setSummary(summaryRes.value);
    } else {
      const msg =
        summaryRes.reason instanceof Error
          ? summaryRes.reason.message
          : "Summary failed";
      errors.push(`Summary: ${formatApiError(msg, "Summary failed")}`);
    }
    if (journalRes.status === "fulfilled") {
      setJournal(journalRes.value);
    } else {
      const msg =
        journalRes.reason instanceof Error
          ? journalRes.reason.message
          : "Journal failed";
      errors.push(`Journal: ${formatApiError(msg, "Journal failed")}`);
    }
    if (ordersRes.status === "fulfilled") {
      setOrders(ordersRes.value);
    } else {
      const msg =
        ordersRes.reason instanceof Error
          ? ordersRes.reason.message
          : "Orders failed";
      errors.push(`Orders: ${formatApiError(msg, "Orders failed")}`);
    }
    setError(errors.length ? errors.join(" ") : null);
  }, [range]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!selectedOrderId) {
      setRefundCtx(null);
      return;
    }
    fetchRefundContext(selectedOrderId)
      .then(setRefundCtx)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Refund context failed"),
      );
  }, [selectedOrderId]);

  async function submitRefund(e: React.FormEvent) {
    e.preventDefault();
    if (!refundCtx) return;
    setPending(true);
    setError(null);
    try {
      const shippingRefundKobo = includeShipping
        ? refundCtx.shippingRemainingKobo
        : 0;
      if (deductionPercent.trim()) {
        await createRefund({
          orderId: refundCtx.orderId,
          productDeductionPercent: Number(deductionPercent),
          shippingRefundKobo,
          note: note || undefined,
        });
      } else if (productRefundNaira.trim()) {
        await createRefund({
          orderId: refundCtx.orderId,
          productRefundKobo: parseNairaToKobo(productRefundNaira),
          shippingRefundKobo,
          note: note || undefined,
        });
      } else {
        await createRefund({
          orderId: refundCtx.orderId,
          productRefundKobo: refundCtx.productRemainingKobo,
          shippingRefundKobo,
          note: note || undefined,
        });
      }
      setNote("");
      setDeductionPercent("");
      setProductRefundNaira("");
      await load();
      const ctx = await fetchRefundContext(refundCtx.orderId);
      setRefundCtx(ctx);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Refund failed");
    } finally {
      setPending(false);
    }
  }

  async function handleSyncSettlements() {
    setSyncingSettlements(true);
    setSettlementSyncMessage(null);
    setError(null);
    try {
      const result = await syncPaystackSettlements();
      setSettlementSyncMessage(
        `Synced ${result.scanned} settlement(s): ${result.posted} posted, ${result.duplicate} already booked, ${result.skipped} skipped.`,
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Settlement sync failed");
    } finally {
      setSyncingSettlements(false);
    }
  }

  const summaryCards: {
    label: string;
    kobo: number;
    scope: "period" | "balance";
    count?: boolean;
  }[] = summary
    ? [
        {
          label: "Gross product",
          kobo: summary.grossProductRevenueKobo,
          scope: "period",
        },
        {
          label: "Gross shipping",
          kobo: summary.grossShippingRevenueKobo,
          scope: "period",
        },
        { label: "Net total", kobo: summary.netTotalKobo, scope: "period" },
        {
          label: "Paid orders",
          kobo: summary.paidOrderCount,
          scope: "period",
          count: true,
        },
        {
          label: "Product refunds",
          kobo: summary.productRefundsKobo,
          scope: "period",
        },
        {
          label: "Shipping refunds",
          kobo: summary.shippingRefundsKobo,
          scope: "period",
        },
        {
          label: "Restocking withheld",
          kobo: summary.withheldRestockingKobo,
          scope: "period",
        },
        {
          label: "Paystack clearing",
          kobo: summary.paystackClearingBalanceKobo,
          scope: "balance",
        },
        {
          label: "Bank / cash",
          kobo: summary.bankAndCashBalanceKobo,
          scope: "balance",
        },
      ]
    : [];

  return (
    <div className="min-w-0 max-w-full space-y-10">
      <div>
        <Link href="/admin" className="text-sm text-stone-600 hover:text-stone-900">
          ← Admin
        </Link>
        <h1 className="mt-2 font-serif text-2xl text-stone-900">Finance</h1>
        <p className="mt-1 text-sm text-stone-600">
          Ledger summary and off-Paystack refunds (bank/cash). Dates use Lagos
          time.
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={`rounded border px-3 py-2 text-sm ${
                rangePreset === "month"
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-300 bg-white text-stone-800"
              }`}
              onClick={() => {
                setRangePreset("month");
                setFromDate(formatLagosDateInput(startOfLagosMonth()));
                setToDate(formatLagosDateInput());
              }}
            >
              This month
            </button>
            <button
              type="button"
              className={`rounded border px-3 py-2 text-sm ${
                rangePreset === "all"
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-300 bg-white text-stone-800"
              }`}
              onClick={() => {
                setRangePreset("all");
                setFromDate("");
                setToDate("");
              }}
            >
              All time
            </button>
          </div>
          <label className="block text-sm">
            From
            <input
              type="date"
              className="mt-1 block rounded border border-stone-300 px-3 py-2"
              value={rangePreset === "all" ? "" : fromDate}
              disabled={rangePreset === "all"}
              placeholder={rangePreset === "all" ? "All time" : undefined}
              onChange={(e) => {
                setRangePreset("custom");
                setFromDate(e.target.value);
              }}
            />
          </label>
          <label className="block text-sm">
            To
            <input
              type="date"
              className="mt-1 block rounded border border-stone-300 px-3 py-2"
              value={rangePreset === "all" ? "" : toDate}
              disabled={rangePreset === "all"}
              placeholder={rangePreset === "all" ? "All time" : undefined}
              onChange={(e) => {
                setRangePreset("custom");
                setToDate(e.target.value);
              }}
            />
          </label>
          <button
            type="button"
            disabled={syncingSettlements}
            onClick={() => void handleSyncSettlements()}
            className="rounded border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 hover:bg-stone-50 disabled:opacity-50"
          >
            {syncingSettlements ? "Syncing…" : "Sync Paystack settlements"}
          </button>
        </div>
        {settlementSyncMessage ? (
          <p className="mt-2 text-sm text-stone-600">{settlementSyncMessage}</p>
        ) : null}
      </div>

      {error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      {summary ? (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {summaryCards.map(({ label, kobo, scope, count }) => (
            <div
              key={label}
              className="rounded-lg border border-stone-200 bg-white p-4"
            >
              <p className="text-xs uppercase tracking-wide text-stone-500">
                {label}
                {scope === "balance"
                  ? " · all-time balance"
                  : rangePreset === "all"
                    ? " · all time"
                    : " · selected period"}
              </p>
              <p className="mt-1 text-lg font-medium text-stone-900">
                {count ? String(kobo) : formatKobo(kobo)}
              </p>
            </div>
          ))}
        </section>
      ) : null}

      <section className="rounded-lg border border-stone-200 bg-white p-4">
        <h2 className="text-lg font-medium text-stone-900">Record refund</h2>
        <form onSubmit={submitRefund} className="mt-4 space-y-4">
          <label className="block text-sm">
            Paid order
            <select
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
            >
              <option value="">Select order…</option>
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id.slice(0, 8).toUpperCase()} — {o.customerName} (
                  {formatKobo(o.totalKobo)})
                </option>
              ))}
            </select>
          </label>
          {selectedOrderId ? (
            <Link
              href={`/admin/orders/${selectedOrderId}`}
              className="text-sm text-stone-700 underline"
            >
              View order detail
            </Link>
          ) : null}

          {refundCtx ? (
            <dl className="grid gap-2 text-sm text-stone-700 sm:grid-cols-2">
              <div>
                Product paid: {formatKobo(refundCtx.subtotalKobo)}
              </div>
              <div>
                Product remaining:{" "}
                {formatKobo(refundCtx.productRemainingKobo)}
              </div>
              <div>
                Shipping paid: {formatKobo(refundCtx.deliveryFeeKobo)}
              </div>
              <div>
                Shipping remaining:{" "}
                {formatKobo(refundCtx.shippingRemainingKobo)}
              </div>
            </dl>
          ) : null}

          <label className="block text-sm">
            Product restocking % (optional)
            <input
              type="number"
              min={0}
              max={100}
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              placeholder="e.g. 10"
              value={deductionPercent}
              onChange={(e) => setDeductionPercent(e.target.value)}
            />
          </label>

          <label className="block text-sm">
            Product refund (₦ naira, optional if using %)
            <input
              type="number"
              min={0}
              step={0.01}
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              placeholder="e.g. 1500.00"
              value={productRefundNaira}
              onChange={(e) => setProductRefundNaira(e.target.value)}
            />
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={includeShipping}
              onChange={(e) => setIncludeShipping(e.target.checked)}
            />
            Refund remaining shipping
          </label>

          <label className="block text-sm">
            Note
            <textarea
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>

          <button
            type="submit"
            disabled={pending || !refundCtx}
            className="rounded bg-stone-900 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            {pending ? "Saving…" : "Record refund"}
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-lg font-medium text-stone-900">Journal</h2>
        <ul className="mt-3 space-y-4">
          {journal.map((entry) => (
            <li
              key={entry.id}
              className="rounded-lg border border-stone-200 bg-white p-4 text-sm"
            >
              <p className="font-medium text-stone-900">
                {entry.kind} — {entry.reference}
              </p>
              <p className="text-stone-500">
                {new Date(entry.postedAt).toLocaleString()}
              </p>
              <ul className="mt-2 space-y-1 overflow-x-auto font-mono text-xs break-all text-stone-700">
                {entry.lines.map((line, i) => (
                  <li key={i}>
                    {line.accountCode} Dr {line.debitKobo} / Cr{" "}
                    {line.creditKobo}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}