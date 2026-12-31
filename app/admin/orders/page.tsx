"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { PlainLink } from "@/components/ui/plain-link";
import { DeliveriesSkeleton } from "@/components/ui/skeleton-layouts";
import { fetchPartPaidOrders, type PartPaidOrder } from "@/lib/admin-orders";
import { formatNgn } from "@/lib/format";
import { formatDay } from "@/lib/payment-plans";
import { useLiveRefresh } from "@/lib/use-live-refresh";

const TABS = [
  { label: "All", empty: "No orders with payments left.", keep: () => true },
  {
    label: "Overdue",
    empty: "Nobody is late.",
    keep: (o: PartPaidOrder) => o.late,
  },
  {
    label: "Past grace period",
    empty: "Nobody is past their grace period.",
    keep: (o: PartPaidOrder) => o.lapsed,
  },
];

function nextPayment(order: PartPaidOrder) {
  if (order.cancelling) return "Being cancelled";
  if (!order.nextAmountKobo || !order.nextDueOn) return "";
  const amount = formatNgn(order.nextAmountKobo);
  const day = formatDay(order.nextDueOn);
  return order.late ? `${amount} was due ${day}` : `${amount} due ${day}`;
}

export default function AdminPartPaidOrdersPage() {
  const [tab, setTab] = useState(TABS[0]);
  const [orders, setOrders] = useState<PartPaidOrder[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPartPaidOrders()
      .then(setOrders)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Could not load orders"),
      );
  }, []);

  useLiveRefresh(orders ? "part-paid" : null, fetchPartPaidOrders, setOrders);

  const shown = orders?.filter(tab.keep);

  return (
    <div className="mx-auto min-w-0 max-w-3xl space-y-6">
      <h1 className="font-serif text-2xl text-stone-900">Part-paid orders</h1>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
        {TABS.map((t) => (
          <Button
            key={t.label}
            size="sm"
            variant={t === tab ? "primary" : "secondary"}
            aria-pressed={t === tab}
            onClick={() => setTab(t)}
          >
            {t.label}
          </Button>
        ))}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : !shown ? (
        <DeliveriesSkeleton />
      ) : shown.length === 0 ? (
        <p className="border border-stone-200 bg-white px-4 py-8 text-center text-sm text-stone-500">
          {tab.empty}
        </p>
      ) : (
        <ul className="space-y-3">
          {shown.map((order) => (
            <li
              key={order.id}
              className="border border-stone-200 bg-white p-4 text-sm text-stone-700"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium text-stone-900">
                  {order.customerName} · {order.orderNumber}
                </p>
                <p
                  className={
                    order.late
                      ? "font-medium text-red-700"
                      : "font-medium text-stone-900"
                  }
                >
                  {nextPayment(order)}
                </p>
              </div>
              <p className="mt-1">{order.itemsSummary}</p>
              <p className="text-stone-500">
                {order.planName} · {formatNgn(order.paidKobo)} of{" "}
                {formatNgn(order.totalKobo)} paid
              </p>
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                <PlainLink href={`/admin/orders/${order.id}`} tone="emphasis">
                  View order
                </PlainLink>
                <PlainLink href={`tel:${order.customerPhone}`} tone="default">
                  {order.customerPhone}
                </PlainLink>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
