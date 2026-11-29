"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { plainLinkClass } from "@/lib/plain-link";
import {
  createRefund,
  fetchPaidOrders,
  fetchRefundContext,
  formatKobo,
  parseNairaToKobo,
  type PaidOrderRow,
  type RefundContext,
} from "@/lib/admin-finance";

type Props = {
  onRecorded?: () => void;
  initialOrderId?: string;
};

export function RecordRefundForm({ onRecorded, initialOrderId }: Props) {
  const [orders, setOrders] = useState<PaidOrderRow[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState(initialOrderId ?? "");
  const [refundCtx, setRefundCtx] = useState<RefundContext | null>(null);
  const [deductionPercent, setDeductionPercent] = useState("");
  const [productRefundNaira, setProductRefundNaira] = useState("");
  const [includeShipping, setIncludeShipping] = useState(false);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPaidOrders().then(setOrders).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (initialOrderId) setSelectedOrderId(initialOrderId);
  }, [initialOrderId]);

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

  async function submit(e: React.FormEvent) {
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
      const ctx = await fetchRefundContext(refundCtx.orderId);
      setRefundCtx(ctx);
      onRecorded?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Refund failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="rounded-sm border border-stone-200 bg-white p-5">
      <h2 className="text-sm font-medium text-stone-900">Record refund</h2>
      {error ? (
        <p className="mt-2 text-sm text-red-700">{error}</p>
      ) : null}
      <form onSubmit={submit} className="mt-4 space-y-4">
        <label className="block text-sm text-stone-700">
          Paid order
          <select
            className="mt-1 w-full rounded-sm border border-stone-300 px-3 py-2 text-sm"
            value={selectedOrderId}
            onChange={(e) => setSelectedOrderId(e.target.value)}
          >
            <option value="">Select order…</option>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.orderNumber} — {o.customerName} ({formatKobo(o.totalKobo)})
              </option>
            ))}
          </select>
        </label>
        {selectedOrderId ? (
          <Link
            href={`/admin/orders/${selectedOrderId}`}
            className={`text-sm ${plainLinkClass} text-stone-600 hover:text-stone-900`}
          >
            View order detail
          </Link>
        ) : null}
        {refundCtx ? (
          <dl className="grid gap-2 rounded-sm bg-stone-50 p-3 text-sm text-stone-700">
            <div>Product paid: {formatKobo(refundCtx.subtotalKobo)}</div>
            <div>
              Product remaining: {formatKobo(refundCtx.productRemainingKobo)}
            </div>
            <div>Shipping paid: {formatKobo(refundCtx.deliveryFeeKobo)}</div>
            <div>
              Shipping remaining:{" "}
              {formatKobo(refundCtx.shippingRemainingKobo)}
            </div>
          </dl>
        ) : null}
        <label className="block text-sm text-stone-700">
          Product restocking % (optional)
          <input
            type="number"
            min={0}
            max={100}
            className="mt-1 w-full rounded-sm border border-stone-300 px-3 py-2"
            placeholder="e.g. 10"
            value={deductionPercent}
            onChange={(e) => setDeductionPercent(e.target.value)}
          />
        </label>
        <label className="block text-sm text-stone-700">
          Product refund (₦ naira, optional if using %)
          <input
            type="number"
            min={0}
            step={0.01}
            className="mt-1 w-full rounded-sm border border-stone-300 px-3 py-2"
            placeholder="e.g. 1500.00"
            value={productRefundNaira}
            onChange={(e) => setProductRefundNaira(e.target.value)}
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-stone-700">
          <input
            type="checkbox"
            checked={includeShipping}
            onChange={(e) => setIncludeShipping(e.target.checked)}
          />
          Refund remaining shipping
        </label>
        <label className="block text-sm text-stone-700">
          Note
          <textarea
            className="mt-1 w-full rounded-sm border border-stone-300 px-3 py-2"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        <p className="text-xs leading-relaxed text-stone-500">
          Leave the amount blank to refund the remaining product balance. A
          restocking % withholds that share from the product refund. The entry
          always hits 1200 and 4900, not Paystack clearing.
        </p>
        <button
          type="submit"
          disabled={pending || !refundCtx}
          className="w-full rounded-sm bg-stone-900 px-4 py-2.5 text-sm text-white disabled:opacity-50"
        >
          {pending ? "Saving…" : "Record refund"}
        </button>
      </form>
    </div>
  );
}