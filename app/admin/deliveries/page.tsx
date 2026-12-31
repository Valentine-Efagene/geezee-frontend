"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { PlainLink } from "@/components/ui/plain-link";
import { DeliveriesSkeleton } from "@/components/ui/skeleton-layouts";
import {
  deliveryLabel,
  fetchDeliveries,
  type DeliveryRow,
} from "@/lib/delivery";
import { formatLagosDateTime } from "@/lib/lagos-time";
import { useLiveRefresh } from "@/lib/use-live-refresh";

const TABS = [
  { done: false, label: "To do" },
  { done: true, label: "Done" },
];

type Loaded = { done: boolean; rows?: DeliveryRow[]; error?: string };

export default function AdminDeliveriesPage() {
  const [done, setDone] = useState(false);
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchDeliveries(done)
      .then((rows) => {
        if (!cancelled) setLoaded({ done, rows });
      })
      .catch((e) => {
        if (cancelled) return;
        setLoaded({
          done,
          error: e instanceof Error ? e.message : "Failed to load deliveries",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [done]);

  useLiveRefresh(
    String(done),
    () => fetchDeliveries(done),
    (rows) => setLoaded({ done, rows }),
  );

  const current = loaded?.done === done ? loaded : null;

  return (
    <div className="mx-auto min-w-0 max-w-3xl space-y-6">
      <h1 className="font-serif text-2xl text-stone-900">Deliveries</h1>
      <div className="flex gap-2" role="group" aria-label="Show">
        {TABS.map((tab) => (
          <Button
            key={tab.label}
            size="sm"
            variant={tab.done === done ? "primary" : "secondary"}
            aria-pressed={tab.done === done}
            onClick={() => setDone(tab.done)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {current?.error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {current.error}
        </p>
      ) : !current?.rows ? (
        <DeliveriesSkeleton />
      ) : current.rows.length === 0 ? (
        <p className="border border-stone-200 bg-white px-4 py-8 text-center text-sm text-stone-500">
          {done ? "Nothing delivered or picked up yet." : "Nothing to do."}
        </p>
      ) : (
        <ul className="space-y-3">
          {current.rows.map((d) => (
            <li
              key={d.orderId}
              className="border border-stone-200 bg-white p-4 text-sm text-stone-700"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium text-stone-900">
                  {d.customerName} · {d.orderNumber}
                </p>
                <p className="font-medium text-stone-900">
                  {d.cancellationRequested
                    ? "Cancellation requested"
                    : deliveryLabel(d.status)}
                </p>
              </div>
              <p className="mt-1">{d.pickup ? "Pickup" : d.addressLine}</p>
              <p className="text-stone-500">{d.itemsSummary}</p>
              <p className="mt-2">
                Customer:{" "}
                <PlainLink href={`tel:${d.customerPhone}`} tone="default">
                  {d.customerPhone}
                </PlainLink>
              </p>
              {d.riderName || d.riderPhone || d.company ? (
                <p>
                  Rider:{" "}
                  {[d.riderName, d.riderPhone, d.company]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              ) : null}
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                <PlainLink href={`/admin/orders/${d.orderId}`} tone="emphasis">
                  {d.pickup ? "Update pickup" : "Update delivery"}
                </PlainLink>
                <span className="text-xs text-stone-500">
                  Paid {formatLagosDateTime(d.paidAt)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
