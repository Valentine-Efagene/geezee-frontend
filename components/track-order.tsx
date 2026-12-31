"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { OrderItemPhoto } from "@/components/order-item-photo";
import { OrderActions } from "@/components/account/order-actions";
import { OrderPlanSchedule } from "@/components/account/order-plan";
import { OrderProgress } from "@/components/account/order-progress";
import { OrderReviews } from "@/components/account/order-reviews";
import { OrderTracking } from "@/components/account/order-tracking";
import { useAuth } from "@/components/auth-provider";
import { PhoneField } from "@/components/phone-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlainLink } from "@/components/ui/plain-link";
import { TrackedOrderSkeleton } from "@/components/ui/skeleton-layouts";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { ApiHttpError } from "@/lib/api";
import {
  checkoutTokenFor,
  hasExpiredLink,
  keepLinkToken,
  orderPhoneFor,
} from "@/lib/checkout-idempotency";
import { trackOrder, type TrackedOrder } from "@/lib/delivery";
import { formatEstimate } from "@/lib/delivery-times";
import { focusFirstError } from "@/lib/focus-first-error";
import { isCancelled } from "@/lib/order-status";
import type { OrderProof } from "@/lib/orders";
import { phoneError, toE164 } from "@/lib/phone";
import { plainLinkClassName } from "@/lib/plain-link";
import { useLiveRefresh } from "@/lib/use-live-refresh";

const noSubscription = () => () => {};

export function TrackOrder({ orderNumber }: { orderNumber: string }) {
  const { authReady, session } = useAuth();
  const signedIn = Boolean(session);
  const token = useSyncExternalStore(
    noSubscription,
    () => checkoutTokenFor(orderNumber),
    () => "",
  );
  const knownPhone = useSyncExternalStore(
    noSubscription,
    () => orderPhoneFor(orderNumber),
    () => "",
  );
  const linkExpired = useSyncExternalStore(
    noSubscription,
    () => hasExpiredLink(orderNumber),
    () => false,
  );
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  /** What opened the order on screen, to ask for it again. */
  const [opened, setOpened] = useState<{ number: string; proof: OrderProof } | null>(null);
  const [phone, setPhone] = useState("");
  const [badPhone, setBadPhone] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  /** True once the form is needed: we could not open the order by ourselves, or they want another. */
  const [asking, setAsking] = useState(false);

  useEffect(() => keepLinkToken(orderNumber), [orderNumber]);

  // The buyer's own browser or account can open the order. Everyone else gives the phone.
  const canOpen = Boolean(orderNumber && (token || knownPhone || signedIn));

  useEffect(() => {
    if (!authReady || !canOpen) return;
    let stale = false;
    const proof = {
      paymentAccessToken: token || undefined,
      phone: knownPhone || undefined,
    };
    trackOrder(orderNumber, proof)
      .then((found) => {
        if (stale) return;
        setOrder(found);
        setOpened({ number: orderNumber, proof });
      })
      .catch(() => {
        if (!stale) setAsking(true);
      });
    return () => {
      stale = true;
    };
  }, [authReady, canOpen, orderNumber, token, knownPhone]);

  const changedHere = useLiveRefresh(
    order && opened ? opened.number : null,
    () => trackOrder(opened!.number, opened!.proof),
    setOrder,
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const problem = phoneError(phone, { anyCountry: true });
    setBadPhone(problem);
    if (problem) {
      focusFirstError({ phone: problem }, "track-");
      return;
    }
    setPending(true);
    setError("");
    try {
      const number = String(data.get("order")).trim();
      const proof = { phone: toE164(phone) };
      const found = await trackOrder(number, proof);
      changedHere();
      setOrder(found);
      setOpened({ number, proof });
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

  const opening = !authReady || (canOpen && !asking && !order);
  const showForm = !opening && (asking || !canOpen);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-serif text-3xl text-stone-900">Track order</h1>
      {opening ? <TrackedOrderSkeleton /> : null}
      {showForm && linkExpired && !order ? (
        <p className="mt-6 text-sm text-stone-700" role="status">
          This link has expired. Enter the phone used at checkout to see where
          your order is.
        </p>
      ) : null}
      {showForm ? (
        <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
          <div>
            <label htmlFor="track-order" className="block text-sm font-medium">
              Order number
            </label>
            <Input
              id="track-order"
              name="order"
              className="mt-1"
              defaultValue={order ? "" : orderNumber}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={32}
              required
            />
          </div>
          <PhoneField
            id="track-phone"
            label="Phone used at checkout"
            appearance="compact"
            anyCountry
            value={phone}
            error={badPhone ?? undefined}
            onChange={(value) => {
              setPhone(value);
              setBadPhone(null);
            }}
          />
          <div className="sm:col-span-2">
            <Button type="submit" disabled={pending}>
              <SpinnerButtonContent pending={pending} label="Finding your order">
                Track order
              </SpinnerButtonContent>
            </Button>
          </div>
        </form>
      ) : null}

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
          <ul className="mt-2 space-y-2 text-sm text-stone-600">
            {order.items.map((item, i) => (
              <li key={i} className="flex gap-3">
                <OrderItemPhoto url={item.imageUrl} />
                <span className="min-w-0">
                  {item.productName} · {item.variantLabel} × {item.quantity}
                </span>
              </li>
            ))}
          </ul>
          {isCancelled(order) ? null : (
            <div className="mt-6 border-t border-stone-100 pt-6">
              <OrderProgress order={order} />
              {order.deliveryEstimate ? (
                <div className="mt-6 text-sm">
                  <p className="text-xs uppercase tracking-wide text-stone-500">
                    Expected delivery
                  </p>
                  <p className="mt-1 text-stone-800">
                    {formatEstimate(order.deliveryEstimate)}
                  </p>
                </div>
              ) : null}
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
          {order.plan ? (
            <div className="mt-6 border-t border-stone-100 pt-6">
              <OrderPlanSchedule plan={order.plan} cancelled={order.status === "cancelled"} />
            </div>
          ) : null}
          <div className="mt-6">
            <OrderActions
              order={order}
              token={token}
              onChange={(changed) => {
                changedHere();
                setOrder({
                  ...order,
                  status: changed.status,
                  actions: changed.actions,
                  cancellation: changed.cancellation,
                  plan: changed.plan,
                });
              }}
            />
          </div>
          <OrderReviews order={order} token={token} />
          <p className="mt-6 border-t border-stone-100 pt-4 text-sm text-stone-600">
            Something not right?{" "}
            <PlainLink href="/contact" tone="default">
              Get help with this order
            </PlainLink>
          </p>
        </section>
      ) : null}

      {order && !showForm ? (
        <button
          type="button"
          className={plainLinkClassName({
            tone: "default",
            className: "mt-6 min-h-11",
          })}
          onClick={() => setAsking(true)}
        >
          Track another order
        </button>
      ) : null}
    </div>
  );
}
