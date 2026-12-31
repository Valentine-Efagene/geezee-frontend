"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { ApiHttpError } from "@/lib/api";
import { removePurchased } from "@/lib/cart";
import { focusFirstError } from "@/lib/focus-first-error";
import { PRE_ORDER_CHECKOUT } from "@/lib/pre-order";
import { trackingPath } from "@/lib/order-link";
import { phoneError, toE164 } from "@/lib/phone";
import { viewOrder, type CustomerOrder } from "@/lib/orders";
import {
  paidSoFar,
  pendingCheckoutPhone,
  pendingCheckoutToken,
  rememberOrderAccess,
  settlePendingCheckout,
} from "@/lib/checkout-idempotency";
import { OrderActions } from "@/components/account/order-actions";
import { OrderDetails } from "@/components/account/order-details";
import { OrderPlanSchedule } from "@/components/account/order-plan";
import { useAuth } from "@/components/auth-provider";
import { PhoneField } from "@/components/phone-field";
import { Button, linkButtonClassName } from "@/components/ui/button";
import { CheckoutCompleteSkeleton } from "@/components/ui/skeleton-layouts";
import { PlainLink } from "@/components/ui/plain-link";

const POLL_MS = 2500;
/** After this many checks without a payment, say so instead of only showing a skeleton. */
const SLOW_AFTER = 8;

type Lookup = {
  order?: CustomerOrder;
  notFound?: boolean;
  slow?: boolean;
  /** An order with payments left, while its newest payment has not arrived. */
  waiting?: CustomerOrder;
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
  const token = useSyncExternalStore(
    noSubscription,
    pendingCheckoutToken,
    () => "",
  );
  const { authReady, session } = useAuth();
  const signedIn = Boolean(session);
  const [entered, setEntered] = useState<{ phone: string } | null>(null);
  const [typed, setTyped] = useState<string | null>(null);
  const [badPhone, setBadPhone] = useState<string | null>(null);
  const [lookup, setLookup] = useState<Lookup>({});
  const phone = entered?.phone ?? storedPhone;
  /** Something to look the order up with, so there is no need to ask. */
  const known = Boolean(phone || token || signedIn);

  useEffect(() => {
    if (!reference || !authReady || !known) return;

    let cancelled = false;
    let timer: number | undefined;
    const check = async (attempt: number) => {
      let waiting: CustomerOrder | undefined;
      try {
        const order = await viewOrder(reference, {
          phone: phone || undefined,
          paymentAccessToken: token || undefined,
        });
        if (cancelled) return;
        // It was part paid before they left for Paystack too, so wait for the amount to move.
        if (
          order.status === "part_paid" &&
          (order.plan?.paidKobo ?? 0) <= paidSoFar(order.id)
        ) {
          waiting = order;
        } else if (order.status !== "placed") {
          // Cancelled keeps the bag: the shopper can order it again.
          const lines = settlePendingCheckout(order.id);
          if (order.status !== "cancelled" && lines.length) removePurchased(lines);
          rememberOrderAccess(order.orderNumber, {
            trackingKey: order.trackingKey,
            phone,
          });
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
      if (attempt >= SLOW_AFTER) setLookup({ slow: true, waiting });
      timer = window.setTimeout(() => void check(attempt + 1), POLL_MS);
    };
    void check(1);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // `entered` is a new object on every submit, so the same number can be tried again.
  }, [reference, phone, token, entered, authReady, known]);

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

  const { order, notFound, slow, waiting } = lookup;
  const preorder = order?.plan?.kind === "preorder";
  const partPaid = order?.status === "part_paid";

  function onPhone(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = typed ?? phone;
    const problem = phoneError(value, { anyCountry: true });
    setBadPhone(problem);
    if (problem) {
      focusFirstError({ phone: problem }, "order-");
      return;
    }
    setLookup({});
    setEntered({ phone: toE164(value) });
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="font-serif text-3xl text-stone-900">Order status</h1>

      {authReady && (!known || notFound) ? (
        <form className="mt-6" onSubmit={onPhone}>
          <p className="text-sm text-stone-600">
            Enter the phone number you used at checkout to view your order.
          </p>
          <div className="mt-4">
            <PhoneField
              id="order-phone"
              appearance="compact"
              anyCountry
              enterKeyHint="go"
              value={typed ?? phone}
              error={
                badPhone ??
                (notFound && phone
                  ? "We could not find this order. Check the phone number matches checkout."
                  : undefined)
              }
              onChange={(value) => {
                setTyped(value);
                setBadPhone(null);
              }}
            />
          </div>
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
              {waiting ? (
                <PlainLink
                  href={trackingPath(waiting.orderNumber, waiting.trackingKey)}
                  tone="default"
                >
                  go back to your order
                </PlainLink>
              ) : (
                <PlainLink href="/checkout" tone="default">
                  go back to checkout
                </PlainLink>
              )}
              .
            </p>
          ) : null}
          <CheckoutCompleteSkeleton />
        </>
      ) : order.status === "paid" || partPaid ? (
        <div
          className="mt-8 rounded-none border border-stone-200 bg-white p-6"
        >
          <div role="status">
            <p className="text-sm text-stone-600">
              {partPaid ? "Payment received" : "Order confirmed"}
            </p>
            <p className="mt-2 font-serif text-2xl text-stone-900">
              #{order.orderNumber}
            </p>
            <p className="mt-2 text-sm text-stone-600">
              We sent a confirmation email
              {order.customerEmail ? (
                <>
                  {" "}
                  to <span className="break-all">{order.customerEmail}</span>
                </>
              ) : null}
              .{" "}
              {order.plan?.waitingForStock
                ? `Your slot is secured. We will email you when your piece arrives, ${partPaid ? "and send it once it is fully paid" : "then send it"}.`
                : partPaid
                ? "We send your order once it is fully paid, and email you before each payment is due."
                : "Delivery updates will follow by email."}
            </p>
            {order.pickup || partPaid || order.plan?.waitingForStock ? null : (
              <p className="mt-2 text-sm text-stone-800">
                You will need a delivery code. We will email it when your order
                is out for delivery. Give it to the rider once you have your
                parcel.
              </p>
            )}
          </div>
          <div className="my-6 border-y border-stone-200 py-6">
            <OrderDetails order={order} />
            {order.plan ? (
              <div className="mt-6">
                <OrderPlanSchedule plan={order.plan} cancelled={order.status === "cancelled"} />
              </div>
            ) : null}
            <div className="mt-6">
              <OrderActions
                order={order}
                token={token}
                onChange={(changed) => setLookup({ order: changed })}
              />
            </div>
          </div>
          <PlainLink
            href={trackingPath(order.orderNumber, order.trackingKey)}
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
      ) : order.plan?.paidKobo ? (
        <p className="mt-8 border border-stone-200 bg-stone-50 p-6 text-sm text-stone-800" role="status">
          Order #{order.orderNumber} was already cancelled. We will send this
          payment back to you.
        </p>
      ) : (
        <div
          className="mt-8 rounded-none border border-stone-200 bg-stone-50 p-6"
          role="status"
        >
          <p className="font-medium text-stone-900">
            Payment did not go through
          </p>
          <p className="mt-2 text-sm text-stone-600">
            Order #{order.orderNumber} was cancelled.
            {preorder ? "" : " Your bag is still here."}
          </p>
          <Link
            href={preorder ? PRE_ORDER_CHECKOUT : "/checkout"}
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
