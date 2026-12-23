"use client";

import { useState } from "react";
import { OrderProgress } from "@/components/account/order-progress";
import { OrderTracking } from "@/components/account/order-tracking";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { ApiHttpError } from "@/lib/api";
import { trackOrder, type TrackedOrder } from "@/lib/delivery";

export function TrackOrder({ orderNumber }: { orderNumber: string }) {
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setPending(true);
    setError("");
    try {
      setOrder(
        await trackOrder(
          String(data.get("order")).trim(),
          String(data.get("phone")).trim(),
        ),
      );
    } catch (err) {
      setOrder(null);
      setError(
        err instanceof ApiHttpError && err.status !== 404
          ? err.message
          : err instanceof ApiHttpError
            ? "We could not find this order. Check the order number and phone."
            : "Could not reach Geezee. Try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-serif text-3xl text-stone-900">Track order</h1>
      <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
        <div>
          <label htmlFor="track-order" className="block text-sm font-medium">
            Order number
          </label>
          <Input
            id="track-order"
            name="order"
            className="mt-1"
            defaultValue={orderNumber}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={32}
            required
          />
        </div>
        <div>
          <label htmlFor="track-phone" className="block text-sm font-medium">
            Phone used at checkout
          </label>
          <Input
            id="track-phone"
            name="phone"
            className="mt-1"
            type="tel"
            autoComplete="tel"
            maxLength={32}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={pending}>
            <SpinnerButtonContent pending={pending} label="Finding your order">
              Track order
            </SpinnerButtonContent>
          </Button>
        </div>
      </form>

      {error ? (
        <p className="mt-6 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      {order ? (
        <section
          className="mt-8 border border-stone-200 bg-white p-5"
          aria-label={`Order ${order.orderNumber}`}
        >
          <p className="font-serif text-2xl text-stone-900">
            #{order.orderNumber}
          </p>
          <ul className="mt-2 text-sm text-stone-600">
            {order.items.map((item, i) => (
              <li key={i}>
                {item.productName} · {item.variantLabel} × {item.quantity}
              </li>
            ))}
          </ul>
          {order.status === "cancelled" ? (
            <p className="mt-6 text-sm text-stone-800">
              This order was cancelled.
            </p>
          ) : (
            <div className="mt-6 border-t border-stone-100 pt-6">
              <OrderProgress
                status={order.status}
                pickup={order.pickup}
                tracking={order.tracking}
              />
              {order.pickupAddress ? (
                <div className="mt-6 text-sm">
                  <p className="text-xs uppercase tracking-wide text-stone-500">
                    Pick up from
                  </p>
                  <p className="mt-1 whitespace-pre-line text-stone-800">
                    {order.pickupAddress}
                  </p>
                </div>
              ) : null}
              <OrderTracking tracking={order.tracking} />
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
