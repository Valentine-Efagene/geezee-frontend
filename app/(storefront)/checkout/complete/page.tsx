"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { ApiHttpError } from "@/lib/api";
import { removePurchased } from "@/lib/cart";
import { fetchOrderByReference } from "@/lib/checkout";
import {
  pendingCheckoutPhone,
  settlePendingCheckout,
} from "@/lib/checkout-idempotency";
import { formatNgn } from "@/lib/format";
import { Button, linkButtonClassName } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckoutCompleteSkeleton } from "@/components/ui/skeleton-layouts";
import { PlainLink } from "@/components/ui/plain-link";

const POLL_MS = 2500;
/** After this many checks without a payment, say so instead of only showing a skeleton. */
const SLOW_AFTER = 8;

type Lookup = {
  order?: Awaited<ReturnType<typeof fetchOrderByReference>>;
  notFound?: boolean;
  slow?: boolean;
};

const noSubscription = () => () => {};

function CheckoutCompleteContent() {
  const search = useSearchParams();
  const reference =
    search.get("reference")?.trim() ||
    search.get("trxref")?.trim() ||
    search.get("orderId")?.trim() ||
    "";
  const storedPhone = useSyncExternalStore(
    noSubscription,
    pendingCheckoutPhone,
    () => "",
  );
  const [entered, setEntered] = useState<{ phone: string } | null>(null);
  const [lookup, setLookup] = useState<Lookup>({});
  const phone = entered?.phone ?? storedPhone;

  useEffect(() => {
    if (!reference || !phone) return;

    let cancelled = false;
    let timer: number | undefined;
    const check = async (attempt: number) => {
      try {
        const order = await fetchOrderByReference(reference, phone);
        if (cancelled) return;
        if (order.status !== "placed") {
          // Cancelled keeps the bag: the shopper can order it again.
          const lines = settlePendingCheckout(order.id);
          if (order.status === "paid" && lines.length) removePurchased(lines);
          setLookup({ order });
          return;
        }
      } catch (error) {
        if (cancelled) return;
        if (error instanceof ApiHttpError && [400, 404].includes(error.status)) {
          setLookup({ notFound: true });
          return;
        }
        // Offline, busy or a server fault: keep checking.
      }
      if (attempt >= SLOW_AFTER) setLookup({ slow: true });
      timer = window.setTimeout(() => void check(attempt + 1), POLL_MS);
    };
    void check(1);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // `entered` is a new object on every submit, so the same number can be tried again.
  }, [reference, phone, entered]);

  if (!reference) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>Missing payment reference.</p>
        <PlainLink href="/shop" tone="default" className="mt-4 inline-block">
          Back to shop
        </PlainLink>
      </div>
    );
  }

  const { order, notFound, slow } = lookup;

  function onPhone(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("phone") ?? "").trim();
    if (!value) return;
    setLookup({});
    setEntered({ phone: value });
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="font-serif text-3xl text-stone-900">Order status</h1>

      {!phone || notFound ? (
        <form className="mt-6" onSubmit={onPhone}>
          <p className="text-sm text-stone-600">
            Enter the phone number you used at checkout to view your order.
          </p>
          <label
            htmlFor="order-phone"
            className="mt-4 block text-sm font-medium"
          >
            Phone
          </label>
          <Input
            id="order-phone"
            name="phone"
            className="mt-1"
            type="tel"
            autoComplete="tel"
            enterKeyHint="go"
            required
            defaultValue={phone}
            aria-invalid={Boolean(notFound)}
            aria-describedby={notFound ? "order-phone-error" : undefined}
          />
          {notFound ? (
            <p
              id="order-phone-error"
              className="mt-2 text-sm text-red-700"
              role="alert"
            >
              We could not find this order. Check the phone number matches
              checkout.
            </p>
          ) : null}
          <Button type="submit" className="mt-4">
            View order
          </Button>
        </form>
      ) : !order ? (
        <>
          {slow ? (
            <p className="mt-6 text-sm text-stone-600" role="status">
              We have not received your payment yet. This page updates by
              itself. If you did not pay,{" "}
              <PlainLink href="/checkout" tone="default">
                go back to checkout
              </PlainLink>
              .
            </p>
          ) : null}
          <CheckoutCompleteSkeleton />
        </>
      ) : order.status === "paid" ? (
        <div
          className="mt-8 rounded-none border border-stone-200 bg-stone-50 p-6"
          role="status"
        >
          <p className="text-sm text-stone-600">Order confirmed</p>
          <p className="mt-2 font-serif text-2xl text-stone-900">
            #{order.orderNumber}
          </p>
          <p className="mt-2 text-sm">Total: {formatNgn(order.totalKobo)}</p>
          <p className="mt-4 text-sm text-stone-600">
            We sent a confirmation email. Delivery updates will follow by email.
          </p>
          <PlainLink
            href={`/track?order=${order.orderNumber}`}
            tone="default"
            className="mt-2 inline-block"
          >
            Track order
          </PlainLink>
          <br />
          <Link
            href="/shop"
            className={linkButtonClassName({
              variant: "primary",
              className: "mt-6",
            })}
          >
            Continue shopping
          </Link>
        </div>
      ) : (
        <div
          className="mt-8 rounded-none border border-stone-200 bg-stone-50 p-6"
          role="status"
        >
          <p className="font-medium text-stone-900">
            Payment did not go through
          </p>
          <p className="mt-2 text-sm text-stone-600">
            Order #{order.orderNumber} was cancelled. Your bag is still here.
          </p>
          <Link
            href="/checkout"
            className={linkButtonClassName({
              variant: "primary",
              className: "mt-6",
            })}
          >
            Try again
          </Link>
        </div>
      )}
    </div>
  );
}

export default function CheckoutCompletePage() {
  return (
    <Suspense fallback={<CheckoutCompleteSkeleton />}>
      <CheckoutCompleteContent />
    </Suspense>
  );
}
