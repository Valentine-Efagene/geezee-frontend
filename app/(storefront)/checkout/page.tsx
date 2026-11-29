"use client";

import Link from "next/link";
import { plainLinkClass } from "@/lib/plain-link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useAuth } from "@/components/auth-provider";
import { EmptyState } from "@/components/empty-state";
import { cartSubtotalKobo } from "@/lib/cart";
import { formatNgn } from "@/lib/format";
import { formatApiError } from "@/lib/api-error";
import {
  fetchCheckoutSettings,
  fetchNgCities,
  fetchNgStates,
  postCheckout,
  startOrderPayment,
  type GeoState,
} from "@/lib/checkout";

export default function CheckoutPage() {
  const { lines } = useCart();
  const { session } = useAuth();
  const subtotal = cartSubtotalKobo(lines);

  const [deliveryFeeKobo, setDeliveryFeeKobo] = useState(0);
  const [states, setStates] = useState<GeoState[]>([]);
  const [stateCode, setStateCode] = useState("");
  const [cities, setCities] = useState<{ name: string }[]>([]);
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [citiesError, setCitiesError] = useState<string | null>(null);

  useEffect(() => {
    if (session?.name) setName(session.name);
    if (session?.email) setEmail(session.email);
  }, [session]);

  useEffect(() => {
    void fetchCheckoutSettings().then((s) =>
      setDeliveryFeeKobo(s.defaultDeliveryFeeKobo),
    );
    void fetchNgStates().then((r) => setStates(r.items));
  }, []);

  useEffect(() => {
    if (!stateCode) {
      setCities([]);
      setCity("");
      setCitiesError(null);
      return;
    }
    setCitiesError(null);
    void fetchNgCities(stateCode)
      .then((r) => {
        setCities(r.items);
        if (r.items.length === 0) {
          setCitiesError("No areas returned for this state. Try again later.");
        }
      })
      .catch((err) => {
        setCities([]);
        setCitiesError(
          formatApiError(
            err instanceof Error ? err.message : "",
            "Could not load areas for this state",
          ),
        );
      });
  }, [stateCode]);

  const total = subtotal + deliveryFeeKobo;
  const stateName =
    states.find((s) => s.code === stateCode)?.name ?? stateCode;

  async function onPay() {
    setError(null);
    if (lines.length === 0) {
      setError("Your bag is empty.");
      return;
    }
    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !stateCode ||
      !city.trim() ||
      !address.trim()
    ) {
      setError("Fill in contact details, state, area, and street address.");
      return;
    }
    setBusy(true);
    try {
      const checkout = await postCheckout({
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        delivery: {
          country: "Nigeria",
          state: stateName || stateCode,
          city,
          address,
        },
        lines: lines.map((l) => ({
          variantId: l.variantId,
          quantity: l.quantity,
        })),
      });
      const payment = await startOrderPayment(
        checkout.orderId,
        checkout.paymentAccessToken,
      );
      if (typeof window !== "undefined") {
        sessionStorage.setItem(
          `geezee_checkout_phone_${checkout.orderId}`,
          phone,
        );
      }
      window.location.href = payment.checkoutUrl;
    } catch (e) {
      const raw = e instanceof Error ? e.message : "";
      setError(formatApiError(raw, "Checkout failed"));
    } finally {
      setBusy(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4">
        <EmptyState
          title="Your bag is empty"
          description="Add a unit before checkout."
          action={{ label: "Shop now", href: "/shop" }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Checkout</h1>
      <p className="mt-2 text-sm text-stone-600">
        Guest checkout — no account required.{" "}
        <Link href="/login" className={`${plainLinkClass} text-stone-800 hover:text-stone-900`}>
          Sign in
        </Link>{" "}
        to link this order to your profile.
      </p>

      <div className="mt-8 space-y-4">
        <Field label="Full name">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />
        </Field>
        <Field label="Email">
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </Field>
        <Field label="Phone (WhatsApp)">
          <Input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoComplete="tel"
            required
          />
        </Field>
        <Field label="State">
          <Select
            value={stateCode}
            onChange={(e) => setStateCode(e.target.value)}
            required
          >
            <option value="">Select state</option>
            {states.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="LGA / area">
          <Select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={!stateCode || Boolean(citiesError)}
            required
          >
            <option value="">Select area</option>
            {cities.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>
          {citiesError ? (
            <p className="mt-1.5 text-xs text-red-700" role="alert">
              {citiesError}
            </p>
          ) : null}
        </Field>
        <Field label="Street address">
          <Input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            autoComplete="street-address"
            required
          />
        </Field>
      </div>

      <div className="mt-8 space-y-2 border-t border-stone-200 pt-6 text-sm">
        <div className="flex justify-between">
          <span className="text-stone-600">Subtotal</span>
          <span>{formatNgn(subtotal)}</span>
        </div>
        {deliveryFeeKobo > 0 ? (
          <div className="flex justify-between">
            <span className="text-stone-600">Delivery</span>
            <span>{formatNgn(deliveryFeeKobo)}</span>
          </div>
        ) : null}
        <div className="flex justify-between font-medium text-stone-900">
          <span>Total</span>
          <span>{formatNgn(total)}</span>
        </div>
      </div>

      {error ? (
        <p className="mt-4 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      <Button
        type="button"
        className="mt-6 w-full"
        disabled={busy}
        onClick={() => void onPay()}
      >
        {busy ? "Redirecting to Paystack…" : "Pay with Paystack"}
      </Button>
      <p className="mt-4 text-center text-xs leading-relaxed text-stone-500">
        By paying, you agree to our{" "}
        <Link
          href="/policies/terms"
          className={`${plainLinkClass} text-stone-600 hover:text-stone-900`}
        >
          terms
        </Link>
        ,{" "}
        <Link
          href="/policies/shipping-delivery"
          className={`${plainLinkClass} text-stone-600 hover:text-stone-900`}
        >
          delivery policy
        </Link>
        , and{" "}
        <Link
          href="/policies/returns"
          className={`${plainLinkClass} text-stone-600 hover:text-stone-900`}
        >
          returns policy
        </Link>
        .
      </p>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-stone-800">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}