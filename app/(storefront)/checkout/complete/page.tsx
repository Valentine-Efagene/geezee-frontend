"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { fetchOrderByReference } from "@/lib/checkout";
import { formatNgn } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { plainLinkClass } from "@/lib/plain-link";

function CheckoutCompleteContent() {
  const search = useSearchParams();
  const reference =
    search.get("reference")?.trim() ||
    search.get("trxref")?.trim() ||
    search.get("orderId")?.trim() ||
    "";
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [totalKobo, setTotalKobo] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reference) return;
    const stored =
      typeof window !== "undefined"
        ? sessionStorage.getItem(`geezee_checkout_phone_${reference}`)
        : null;
    if (stored) setPhone(stored);
  }, [reference]);

  useEffect(() => {
    if (!reference || !phone) return;

    let cancelled = false;
    const poll = async () => {
      try {
        const order = await fetchOrderByReference(reference, phone);
        if (cancelled) return;
        setStatus(order.status);
        setOrderNumber(order.orderNumber);
        setTotalKobo(order.totalKobo);
        if (order.status !== "paid") {
          window.setTimeout(poll, 2500);
        }
      } catch {
        if (!cancelled) {
          setError(
            "We could not find this order. Check your phone number matches checkout.",
          );
        }
      }
    };
    void poll();
    return () => {
      cancelled = true;
    };
  }, [reference, phone]);

  if (!reference) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>Missing payment reference.</p>
        <Link
          href="/shop"
          className={`mt-4 inline-block ${plainLinkClass} text-stone-800 hover:text-stone-900`}
        >
          Back to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="font-serif text-3xl text-stone-900">Order status</h1>

      {!phone ? (
        <div className="mt-6">
          <p className="text-sm text-stone-600">
            Enter the phone number you used at checkout to view your order.
          </p>
          <label className="mt-4 block text-sm">
            <span className="font-medium">Phone</span>
            <input
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
        </div>
      ) : null}

      {error ? (
        <p className="mt-6 text-sm text-red-700">{error}</p>
      ) : null}

      {status === "paid" && orderNumber ? (
        <div className="mt-8 rounded-md border border-stone-200 bg-stone-50 p-6">
          <p className="text-sm text-stone-600">Order confirmed</p>
          <p className="mt-2 font-serif text-2xl text-stone-900">
            #{orderNumber}
          </p>
          {totalKobo != null ? (
            <p className="mt-2 text-sm">Total: {formatNgn(totalKobo)}</p>
          ) : null}
          <p className="mt-4 text-sm text-stone-600">
            We sent a confirmation email. Fulfillment updates will follow by
            email.
          </p>
          <Link href="/shop" className="mt-6 inline-block">
            <Button type="button">Continue shopping</Button>
          </Link>
        </div>
      ) : (
        <p className="mt-8 text-sm text-stone-600">
          {phone
            ? "Waiting for payment confirmation from Paystack…"
            : null}
        </p>
      )}
    </div>
  );
}

export default function CheckoutCompletePage() {
  return (
    <Suspense fallback={<PageLoader className="py-16" label="Loading order" />}>
      <CheckoutCompleteContent />
    </Suspense>
  );
}