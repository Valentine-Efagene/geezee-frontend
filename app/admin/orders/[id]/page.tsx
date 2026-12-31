"use client";

import { OrderItemPhoto } from "@/components/order-item-photo";
import { MoneyStatement } from "@/components/admin/finance/money-statement";
import { JournalEntryBlock } from "@/components/admin/finance/journal-entry-block";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { formatKobo } from "@/lib/admin-finance";
import { fetchAdminOrder, type AdminOrderDetail } from "@/lib/admin-orders";
import { formatApiError } from "@/lib/api-error";
import { formatLagosDateTime } from "@/lib/lagos-time";
import { orderStatusLabel } from "@/lib/order-status";
import { useLiveRefresh } from "@/lib/use-live-refresh";
import { RefundProgress } from "@/components/admin/finance/refund-progress";
import {
  CancelOrderButton,
  CancellationPanel,
} from "@/components/admin/cancellation-panel";
import { OrderPlanSchedule } from "@/components/account/order-plan";
import { DeliveryPanel } from "@/components/admin/delivery-panel";
import { AdminOrderDetailSkeleton } from "@/components/ui/skeleton-layouts";
import { ChevronLeft } from "lucide-react";
import { Icon } from "@/components/icons/icon";
import { PlainLink } from "@/components/ui/plain-link";

export default function AdminOrderDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchAdminOrder(id)
      .then(setOrder)
      .catch((e) =>
        setError(
          formatApiError(
            e instanceof Error ? e.message : "Failed to load order",
            "Failed to load order",
          ),
        ),
      );
  }, [id]);

  const changedHere = useLiveRefresh(
    order ? id : null,
    () => fetchAdminOrder(id),
    setOrder,
  );
  const change = (changed: AdminOrderDetail) => {
    changedHere();
    setOrder(changed);
  };

  if (error) {
    return (
      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
        {error}
      </p>
    );
  }

  if (!order) {
    return <AdminOrderDetailSkeleton />;
  }

  const refundedKobo = order.refundCaps
    ? order.refundCaps.productRefundedKobo + order.refundCaps.shippingRefundedKobo
    : 0;
  const keptKobo = order.refunds.reduce((sum, r) => sum + r.restockingKeptKobo, 0);
  const netKobo = order.totalKobo - refundedKobo;
  const feeKobo = order.paystackFeeKobo;

  return (
    <div className="mx-auto min-w-0 max-w-3xl space-y-8">
      <div>
        <Link
          href="/admin"
          className="inline-flex min-h-11 items-center gap-1 text-sm text-stone-600 hover:text-stone-900"
        >
          <Icon icon={ChevronLeft} className="size-4" />
          Admin
        </Link>
        <h1 className="mt-2 font-serif text-2xl text-stone-900">
          Order {order.orderNumber}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Status: {orderStatusLabel(order.status)}
          {order.refundStatus === "refunded" ? " · Refunded" : null}
          {order.refundStatus === "partial_refund" ? " · Partial refund" : null}
        </p>
        {order.canCancel ? (
          <div className="mt-3">
            <CancelOrderButton order={order} onCancelled={change} />
          </div>
        ) : null}
      </div>

      <CancellationPanel order={order} onDecided={change} />

      {order.plan ? (
        <section className="rounded-none border border-stone-200 bg-white p-4">
          <OrderPlanSchedule plan={order.plan} cancelled={order.status === "cancelled"} />
          {order.plan.lapsed ? (
            <p className="mt-3 text-sm text-red-700">
              Late for longer than the {order.plan.graceDays} days this plan
              allows. You can cancel it, or give the customer more time.
            </p>
          ) : null}
        </section>
      ) : null}

      <section className="rounded-none border border-stone-200 bg-white p-4 text-sm">
        <h2 className="font-medium text-stone-900">Timeline (Lagos)</h2>
        <dl className="mt-3 space-y-1 text-stone-700">
          <div>
            <dt className="inline font-medium">Created: </dt>
            <dd className="inline">{formatLagosDateTime(order.createdAt)}</dd>
          </div>
          {order.paidAt ? (
            <div>
              <dt className="inline font-medium">Paid: </dt>
              <dd className="inline">{formatLagosDateTime(order.paidAt)}</dd>
            </div>
          ) : null}
        </dl>
      </section>

      <section className="rounded-none border border-stone-200 bg-white p-4 text-sm">
        <h2 className="font-medium text-stone-900">Customer</h2>
        <p className="mt-2 text-stone-800">{order.customerName}</p>
        <p className="text-stone-600">{order.customerEmail}</p>
        <p className="text-stone-600">{order.customerPhone}</p>
        {order.pickup ? (
          <p className="mt-3 text-stone-700">Picking up from the shop</p>
        ) : null}
        {order.delivery ? (
          <p className="mt-3 text-stone-700">
            {order.delivery.state}
            {order.delivery.city ? ` · ${order.delivery.city}` : ""}
            {order.delivery.address ? (
              <>
                <br />
                <span className="text-stone-600">{order.delivery.address}</span>
              </>
            ) : null}
          </p>
        ) : null}
      </section>

      {order.status === "paid" && !order.plan?.waitingForStock ? (
        // Hidden, not gone, while a cancellation is open: it may hold something half typed.
        <div
          hidden={
            Boolean(order.cancellation) &&
            order.cancellation?.status !== "declined"
          }
        >
          <DeliveryPanel
            orderId={order.id}
            pickup={order.pickup}
            deliveryFeeKobo={order.deliveryFeeKobo}
            latest={order.tracking}
            latestChoices={order.deliveryChoices}
            onChanging={changedHere}
          />
        </div>
      ) : null}

      <section className="rounded-none border border-stone-200 bg-white p-4 text-sm">
        <h2 className="font-medium text-stone-900">Line items</h2>
        <ul className="mt-3 divide-y divide-stone-100">
          {order.items.map((item, i) => (
            <li
              key={i}
              className="flex justify-between gap-4 py-2 text-stone-800"
            >
              <span className="flex min-w-0 gap-3">
                <OrderItemPhoto url={item.imageUrl} />
                <span className="min-w-0">
                  {item.productName} — {item.variantLabel} × {item.quantity}
                </span>
              </span>
              <span className="shrink-0 text-right">
                {formatKobo(item.lineTotalKobo)}
                {item.wasPriceKobo ? (
                  <span className="block text-xs text-stone-500">
                    Sale, usually {formatKobo(item.wasPriceKobo * item.quantity)}
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-stone-100 pt-3">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatKobo(order.subtotalKobo)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{formatKobo(order.deliveryFeeKobo)}</dd>
          </div>
          <div className="flex justify-between font-medium">
            <dt>Total</dt>
            <dd>{formatKobo(order.totalKobo)}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-none border border-stone-200 bg-white p-4 text-sm">
        <h2 className="font-medium text-stone-900">Paystack</h2>
        <dl className="mt-2 space-y-1 font-mono text-xs text-stone-700">
          <div>
            <dt className="font-sans text-stone-500">Reference</dt>
            <dd className="break-all">{order.paystackReference}</dd>
          </div>
          {order.paystackTransactionId || !order.plan ? (
            <div>
              <dt className="font-sans text-stone-500">Transaction ID</dt>
              <dd>{order.paystackTransactionId ?? "—"}</dd>
            </div>
          ) : null}
          <div>
            <dt className="font-sans text-stone-500">Order ID</dt>
            <dd className="break-all">{order.id}</dd>
          </div>
        </dl>
      </section>

      {order.status === "paid" ? (
        <section className="rounded-none border border-stone-200 bg-white p-4 text-sm">
          <h2 className="font-medium text-stone-900">
            What the shop made on this order
          </h2>
          <MoneyStatement
            rows={[
              { label: "Customer paid", kobo: order.totalKobo },
              { label: "Refunded", kobo: refundedKobo, as: "less" },
              {
                label: "Net revenue",
                kobo: netKobo,
                as: "total",
                note:
                  keptKobo > 0
                    ? `Includes ${formatKobo(keptKobo)} kept as restocking.`
                    : undefined,
              },
              {
                label: "Paystack fee",
                kobo: feeKobo ?? 0,
                as: "less",
                note:
                  feeKobo === null
                    ? "Not known yet. Sync Paystack settlements to get it."
                    : undefined,
              },
              {
                label: feeKobo === null ? "Left before the fee" : "Left after the fee",
                kobo: netKobo - (feeKobo ?? 0),
                as: "total",
              },
            ]}
          />
        </section>
      ) : null}

      {order.refundCaps || order.refunds.length > 0 ? (
        <section className="rounded-none border border-stone-200 bg-white p-4 text-sm">
          <h2 className="font-medium text-stone-900">Refunds</h2>
          {order.refundCaps ? (
            <p className="mt-2 text-stone-600">
              Can still be refunded: product {formatKobo(order.refundCaps.productRemainingKobo)}
              , shipping {formatKobo(order.refundCaps.shippingRemainingKobo)}
            </p>
          ) : null}
          <ul className="mt-3 space-y-2">
            {order.refunds.map((r) => (
              <li
                key={r.id}
                className="rounded border border-stone-100 px-3 py-2 text-stone-700"
              >
                {formatLagosDateTime(r.processedAt ?? r.createdAt)} — product{" "}
                {formatKobo(r.productRefundKobo)}, shipping{" "}
                {formatKobo(r.shippingRefundKobo)}{" "}
                <RefundProgress status={r.status} />
                {r.restockingKeptKobo > 0 ? (
                  <span className="block">
                    {formatKobo(r.restockingKeptKobo)} kept as restocking
                  </span>
                ) : null}
                {r.note ? (
                  <span className="block text-stone-500">{r.note}</span>
                ) : null}
              </li>
            ))}
          </ul>
          <PlainLink
            href="/admin/finance/refunds"
            tone="default"
            className="mt-3 inline-block"
          >
            {order.refunds.some((r) => r.status !== "failed")
              ? "Send another refund"
              : "Send a refund"}
          </PlainLink>
        </section>
      ) : null}

      <section>
        <h2 className="text-lg font-medium text-stone-900">Journal entries</h2>
        <ul className="mt-3 space-y-4">
          {order.journal.length === 0 ? (
            <li className="text-sm text-stone-500">No journal entries yet.</li>
          ) : (
            order.journal.map((entry) => (
              <li key={entry.id}>
                <JournalEntryBlock entry={entry} />
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}