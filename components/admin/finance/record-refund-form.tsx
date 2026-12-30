"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckboxField } from "@/components/ui/checkbox";
import { Combobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { PlainLink } from "@/components/ui/plain-link";
import { Textarea } from "@/components/ui/textarea";
import {
  createRefund,
  fetchPaidOrders,
  fetchRefundContext,
  formatKobo,
  parseNairaToKobo,
  type PaidOrderRow,
  type RefundContext,
} from "@/lib/admin-finance";
import { getAdminShopSettings } from "@/lib/admin-settings";
import type { ReturnRules } from "@/lib/store-settings";

type Props = {
  onRecorded?: () => void;
  initialOrderId?: string;
};

function koboToNairaInput(kobo: number): string {
  return (kobo / 100).toFixed(2);
}

/** Empty when none is set, and once part of the product price is back: what is left may be a fee already kept. */
function suggestedPercent(ctx: RefundContext, rules: ReturnRules | null) {
  return ctx.productRemainingKobo === ctx.subtotalKobo
    ? String(rules?.restockingPercent ?? "")
    : "";
}

export function RecordRefundForm({ onRecorded, initialOrderId }: Props) {
  const [orders, setOrders] = useState<PaidOrderRow[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState(initialOrderId ?? "");
  const [refundCtx, setRefundCtx] = useState<RefundContext | null>(null);
  const [rules, setRules] = useState<ReturnRules | null>(null);
  const [rulesFailed, setRulesFailed] = useState(false);
  const [deductionPercent, setDeductionPercent] = useState("");
  const [productRefundNaira, setProductRefundNaira] = useState("");
  const [refundFullProduct, setRefundFullProduct] = useState(false);
  const [includeShipping, setIncludeShipping] = useState(false);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  const orderOptions = useMemo(
    () =>
      orders.map((o) => ({
        value: o.id,
        label: `${o.orderNumber} — ${o.customerName} (${formatKobo(o.totalKobo)})`,
      })),
    [orders],
  );

  useEffect(() => {
    fetchPaidOrders().then(setOrders).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (initialOrderId) setSelectedOrderId(initialOrderId);
  }, [initialOrderId]);

  useEffect(() => {
    // Nothing typed for one order may carry over to the next.
    setRefundCtx(null);
    setError(null);
    setSent(null);
    setRefundFullProduct(false);
    setIncludeShipping(false);
    setProductRefundNaira("");
    setDeductionPercent("");
    if (!selectedOrderId) return;
    let stale = false;
    // Together, so the form never opens before the shop's restocking fee is in it.
    Promise.all([
      fetchRefundContext(selectedOrderId),
      getAdminShopSettings().then((s) => s.returnRules, () => null),
    ])
      .then(([ctx, returnRules]) => {
        if (stale) return;
        setRules(returnRules);
        setRulesFailed(!returnRules);
        setDeductionPercent(suggestedPercent(ctx, returnRules));
        setRefundCtx(ctx);
      })
      .catch((e) => {
        if (!stale)
          setError(e instanceof Error ? e.message : "Refund context failed");
      });
    return () => {
      stale = true;
    };
  }, [selectedOrderId]);

  useEffect(() => {
    if (!refundFullProduct || !refundCtx) return;
    if (refundCtx.productRemainingKobo <= 0) {
      setRefundFullProduct(false);
      setProductRefundNaira("");
      return;
    }
    setDeductionPercent("");
    setProductRefundNaira(koboToNairaInput(refundCtx.productRemainingKobo));
  }, [refundFullProduct, refundCtx]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!refundCtx) return;
    setPending(true);
    setError(null);
    setSent(null);
    try {
      const shippingRefundKobo = includeShipping
        ? refundCtx.shippingRemainingKobo
        : 0;
      let refund: Awaited<ReturnType<typeof createRefund>>;
      if (deductionPercent.trim()) {
        refund = await createRefund({
          orderId: refundCtx.orderId,
          productDeductionPercent: Number(deductionPercent),
          shippingRefundKobo,
          note: note || undefined,
        });
      } else {
        const productRefundKobo = refundFullProduct
          ? refundCtx.productRemainingKobo
          : productRefundNaira.trim()
            ? parseNairaToKobo(productRefundNaira)
            : 0;
        if (productRefundKobo + shippingRefundKobo <= 0) {
          setError(
            "Choose a product amount, refund full remaining product, or include shipping.",
          );
          return;
        }
        refund = await createRefund({
          orderId: refundCtx.orderId,
          productRefundKobo,
          shippingRefundKobo,
          note: note || undefined,
        });
      }
      setSent(
        refund.status === "processed"
          ? "Refunded."
          : "Sent to Paystack. The amounts here change once Paystack confirms the refund.",
      );
      setNote("");
      setDeductionPercent("");
      setProductRefundNaira("");
      setRefundFullProduct(false);
      setIncludeShipping(false);
      const ctx = await fetchRefundContext(refundCtx.orderId);
      setRefundCtx(ctx);
      onRecorded?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Refund failed");
      // A refund Paystack refused is still listed, as failed.
      onRecorded?.();
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="p-5">
      <h2 className="text-sm font-medium text-stone-900">Send a refund</h2>
      {error ? (
        <p className="mt-2 text-sm text-red-700" role="alert">{error}</p>
      ) : null}
      <form onSubmit={submit} className="mt-4 space-y-4">
        <label className="block text-sm text-stone-700">
          Paid order
          <div className="mt-1">
            <Combobox
              options={orderOptions}
              value={selectedOrderId || undefined}
              onValueChange={setSelectedOrderId}
              placeholder="Select order…"
              searchPlaceholder="Search orders…"
            />
          </div>
        </label>
        {selectedOrderId ? (
          <PlainLink
            href={`/admin/orders/${selectedOrderId}`}
            tone="muted"
          >
            View order detail
          </PlainLink>
        ) : null}
        {refundCtx ? (
          <dl className="grid gap-2 rounded-none border border-stone-200 bg-stone-50 p-3 text-sm text-stone-700">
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
        {refundCtx && rules?.exclusions.length ? (
          <div className="text-sm text-stone-700">
            <p className="font-medium">Can&apos;t be returned</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {rules.exclusions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {refundCtx && rulesFailed ? (
          <p className="text-sm text-red-700" role="alert">
            Your return rules did not load. Check the restocking fee yourself.
          </p>
        ) : null}
        <label className="block text-sm text-stone-700">
          Product restocking % (optional)
          <Input
            type="number"
            min={0}
            max={100}
            step="any"
            edges="sharp"
            className="mt-1"
            placeholder="e.g. 10"
            value={deductionPercent}
            disabled={!refundCtx || refundFullProduct}
            readOnly={refundFullProduct}
            onChange={(e) => {
              setDeductionPercent(e.target.value);
              setProductRefundNaira("");
            }}
          />
        </label>
        <CheckboxField
          id="refund-full-product"
          label="Refund full remaining product"
          checked={refundFullProduct}
          disabled={!refundCtx || refundCtx.productRemainingKobo <= 0}
          onCheckedChange={(checked) => {
            const next = checked === true;
            setRefundFullProduct(next);
            if (!next) {
              setProductRefundNaira("");
              if (refundCtx) setDeductionPercent(suggestedPercent(refundCtx, rules));
            }
          }}
        />
        <label className="block text-sm text-stone-700">
          Product refund (₦)
          <Input
            type="number"
            min={0}
            step={0.01}
            edges="sharp"
            className="mt-1"
            placeholder="e.g. 1500.00"
            value={productRefundNaira}
            disabled={!refundCtx || refundFullProduct}
            readOnly={refundFullProduct}
            onChange={(e) => {
              if (refundFullProduct) return;
              setProductRefundNaira(e.target.value);
              // One or the other: the percentage would win over the amount.
              setDeductionPercent("");
            }}
          />
        </label>
        <CheckboxField
          id="refund-shipping"
          label="Refund remaining shipping"
          checked={includeShipping}
          disabled={!refundCtx || refundCtx.shippingRemainingKobo <= 0}
          onCheckedChange={setIncludeShipping}
        />
        <label className="block text-sm text-stone-700">
          Note
          <Textarea
            className="mt-1 min-h-[4.5rem]"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        <p className="text-xs leading-relaxed text-stone-500">
          Paystack sends this money back to the customer. Do not use this form if
          you have already paid them yourself. Restocking % withholds that share
          from the product refund.
        </p>
        {sent ? (
          <p className="text-sm text-emerald-800" role="status">{sent}</p>
        ) : null}
        <Button
          type="submit"
          fullWidth
          disabled={pending || !refundCtx}
        >
          {pending ? "Sending…" : "Send refund"}
        </Button>
      </form>
    </Card>
  );
}