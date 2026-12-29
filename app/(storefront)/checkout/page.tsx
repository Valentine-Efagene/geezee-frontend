"use client";

import { PlainLink } from "@/components/ui/plain-link";
import { plainLinkClassName } from "@/lib/plain-link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  cartFingerprint,
  clearCheckoutIdempotencyKey,
  getCheckoutIdempotencyKey,
  savePendingCheckout,
} from "@/lib/checkout-idempotency";
import { focusFirstError } from "@/lib/focus-first-error";

type Area = { stateCode: string; items: { name: string }[]; error?: string };
type Totals = {
  /** The bag, and whether it is delivered, that these are for. */
  bag: string;
  subtotalKobo: number;
  deliveryFeeKobo: number;
  totalKobo: number;
};

/** 409s that mean this tab's checkout key belongs to an order that can no longer be paid. */
const STALE_ORDER = [
  "Order is cancelled",
  "Checkout idempotency key already used",
];

export default function CheckoutPage() {
  const { lines } = useCart();
  const { session } = useAuth();

  const [defaultFeeKobo, setDefaultFeeKobo] = useState<number | null>(null);
  const [pickupAddress, setPickupAddress] = useState<string | null>(null);
  const [wantsPickup, setWantsPickup] = useState(false);
  const [states, setStates] = useState<GeoState[]>([]);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [stateCode, setStateCode] = useState("");
  const [area, setArea] = useState<Area | null>(null);
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  // Until typed in, these follow the signed-in account.
  const [typedName, setName] = useState<string | null>(null);
  const [typedEmail, setEmail] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  // The API's totals, once it has priced this bag.
  const [priced, setPriced] = useState<Totals | null>(null);

  const pickup = wantsPickup && pickupAddress !== null;
  const bag = `${pickup ? "pickup" : `delivery:${stateCode}`}|${cartFingerprint(lines)}`;
  const name = typedName ?? session?.name ?? "";
  const email = typedEmail ?? session?.email ?? "";
  const cities = area?.stateCode === stateCode ? area.items : [];
  const citiesError = area?.stateCode === stateCode ? area.error : undefined;

  useEffect(() => {
    let stale = false;
    Promise.all([fetchCheckoutSettings(), fetchNgStates()])
      .then(([settings, ng]) => {
        if (stale) return;
        setDefaultFeeKobo(settings.defaultDeliveryFeeKobo);
        setPickupAddress(settings.pickupAddress);
        setStates(ng.items);
      })
      .catch(() => {
        if (!stale) setLoadFailed(true);
      });
    return () => {
      stale = true;
    };
  }, [loadAttempt]);

  useEffect(() => {
    if (!stateCode) return;
    // Ignore a slow answer for a state the shopper has since changed.
    let stale = false;
    fetchNgCities(stateCode)
      .then((r) => {
        if (stale) return;
        setArea({
          stateCode,
          items: r.items,
          error: r.items.length
            ? undefined
            : "No areas returned for this state. Try again later.",
        });
      })
      .catch((err) => {
        if (stale) return;
        setArea({
          stateCode,
          items: [],
          error: formatApiError(
            err instanceof Error ? err.message : "",
            "Could not load areas for this state",
          ),
        });
      });
    return () => {
      stale = true;
    };
  }, [stateCode]);

  useEffect(() => {
    // Coming back from Paystack can restore this page just as it was left: busy.
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) setBusy(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const subtotal = cartSubtotalKobo(lines);
  const deliveryState = states.find((s) => s.code === stateCode);
  // With one fee everywhere, it can be shown before a state is chosen.
  const feeNeedsState =
    !pickup &&
    !deliveryState &&
    states.some((s) => (s.deliveryFeeKobo ?? defaultFeeKobo) !== defaultFeeKobo);
  const feeKobo = pickup
    ? 0
    : feeNeedsState
      ? null
      : (deliveryState?.deliveryFeeKobo ?? defaultFeeKobo);
  const totals: Omit<Totals, "bag"> | null =
    priced?.bag === bag
      ? priced
      : feeKobo === null
        ? null
        : {
            subtotalKobo: subtotal,
            deliveryFeeKobo: feeKobo,
            totalKobo: subtotal + feeKobo,
          };
  const stateName = deliveryState?.name ?? stateCode;

  function clearError(field: string) {
    setFieldErrors((errors) =>
      Object.fromEntries(
        Object.entries(errors).filter(([key]) => key !== field),
      ),
    );
  }

  async function placeOrder() {
    const checkout = await postCheckout({
      customerName: name.trim(),
      customerPhone: phone.trim(),
      customerEmail: email.trim(),
      pickup,
      delivery: pickup
        ? undefined
        : {
            country: "Nigeria",
            state: stateName,
            city,
            address: address.trim().replace(/\s*\n\s*/g, ", "),
          },
      lines: lines.map((l) => ({
        variantId: l.variantId,
        quantity: l.quantity,
      })),
      idempotencyKey: getCheckoutIdempotencyKey(lines),
    });
    savePendingCheckout({ orderId: checkout.orderId, phone, lines });
    if (totals && checkout.totalKobo !== totals.totalKobo) {
      // Never send someone to pay an amount they have not seen.
      setPriced({ ...checkout, bag });
      setError(
        `Prices changed since you filled your bag. The total is now ${formatNgn(checkout.totalKobo)}.`,
      );
      return false;
    }
    try {
      const payment = await startOrderPayment(
        checkout.orderId,
        checkout.paymentAccessToken,
      );
      window.location.href = payment.checkoutUrl;
    } catch (e) {
      if (!(e instanceof Error && e.message === "Order is paid")) throw e;
      window.location.href = `/checkout/complete?orderId=${checkout.orderId}`;
    }
    return true;
  }

  async function onPay(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Enter a valid email";
    if (phone.replace(/\D/g, "").length < 10)
      next.phone = "Enter a valid phone number";
    if (!pickup) {
      if (!stateCode) next.state = "Choose a state";
      if (!city) next.city = "Choose an area";
      if (!address.trim()) next.address = "Enter your street address";
    }
    setFieldErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(next, "checkout-");
      return;
    }

    setBusy(true);
    try {
      let leaving: boolean;
      try {
        leaving = await placeOrder();
      } catch (err) {
        if (!(err instanceof Error && STALE_ORDER.includes(err.message)))
          throw err;
        clearCheckoutIdempotencyKey(lines);
        leaving = await placeOrder();
      }
      // Stay busy while the browser leaves for Paystack.
      if (!leaving) setBusy(false);
    } catch (err) {
      setError(
        formatApiError(
          err instanceof Error ? err.message : "",
          "Checkout failed",
        ),
      );
      setBusy(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4">
        <EmptyState
          framed
          className="min-h-[min(50vh,360px)]"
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
        <PlainLink href="/login" tone="emphasis">
          Sign in
        </PlainLink>{" "}
        to link this order to your profile.
      </p>

      {loadFailed ? (
        <p className="mt-6 text-sm text-red-700" role="alert">
          Delivery options did not load.{" "}
          <button
            type="button"
            className={plainLinkClassName({ tone: "default" })}
            onClick={() => {
              setLoadFailed(false);
              setLoadAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </p>
      ) : null}

      <form onSubmit={(e) => void onPay(e)} noValidate>
        <div className="mt-8 space-y-4">
          <Field id="checkout-name" label="Full name" error={fieldErrors.name}>
            <Input
              id="checkout-name"
              name="name"
              {...invalidProps("checkout-name", fieldErrors.name)}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearError("name");
              }}
              autoComplete="name"
              required
            />
          </Field>
          <Field id="checkout-email" label="Email" error={fieldErrors.email}>
            <Input
              id="checkout-email"
              name="email"
              {...invalidProps("checkout-email", fieldErrors.email)}
              type="email"
              spellCheck={false}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearError("email");
              }}
              autoComplete="email"
              required
            />
          </Field>
          <Field id="checkout-phone" label="Phone (WhatsApp)" error={fieldErrors.phone}>
            <Input
              id="checkout-phone"
              name="phone"
              {...invalidProps("checkout-phone", fieldErrors.phone)}
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clearError("phone");
              }}
              autoComplete="tel"
              required
            />
          </Field>
          {pickupAddress ? (
            <fieldset disabled={busy} className="text-sm">
              <legend className="font-medium text-stone-800">
                How would you like to get it?
              </legend>
              <div className="mt-1.5 grid grid-cols-2 gap-3">
                {[
                  { value: false, label: "Delivery" },
                  { value: true, label: "Pickup" },
                ].map((option) => (
                  <label
                    key={option.label}
                    className="flex cursor-pointer items-center gap-2 border border-stone-200 bg-white px-3 py-2.5 has-checked:border-stone-900"
                  >
                    <input
                      type="radio"
                      name="fulfilment"
                      className="accent-stone-900"
                      checked={wantsPickup === option.value}
                      onChange={() => {
                        setWantsPickup(option.value);
                        setError(null);
                      }}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
          {pickup ? (
            <div className="text-sm">
              <p className="font-medium text-stone-800">Pick up from</p>
              <p className="mt-1 whitespace-pre-line text-stone-700">
                {pickupAddress}
              </p>
              <p className="mt-1 text-xs text-stone-500">
                We will email you when it is ready.
              </p>
            </div>
          ) : (
            <>
              <Field id="checkout-state" label="State" error={fieldErrors.state}>
                <Select
                  name="state"
                  autoComplete="address-level1"
                  value={stateCode}
                  onValueChange={(v) => {
                    // The hidden native select reports "" while its options load.
                    if (!v) return;
                    setStateCode(v);
                    setCity("");
                    clearError("state");
                  }}
                  required
                >
                  <SelectTrigger
                    id="checkout-state"
                    aria-required
                    {...invalidProps("checkout-state", fieldErrors.state)}
                  >
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    {states.map((s) => (
                      <SelectItem key={s.code} value={s.code}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field id="checkout-city" label="LGA / area" error={fieldErrors.city}>
                <Select
                  name="city"
                  autoComplete="address-level2"
                  value={city}
                  onValueChange={(v) => {
                    if (!v) return;
                    setCity(v);
                    clearError("city");
                  }}
                  disabled={!stateCode || Boolean(citiesError)}
                  required
                >
                  <SelectTrigger
                    id="checkout-city"
                    aria-required
                    {...invalidProps("checkout-city", fieldErrors.city)}
                  >
                    <SelectValue placeholder="Select area" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((c) => (
                      <SelectItem key={c.name} value={c.name}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {citiesError ? (
                  <p className="mt-1.5 text-xs text-red-700" role="alert">
                    {citiesError}
                  </p>
                ) : null}
              </Field>
              <Field id="checkout-address" label="Street address" error={fieldErrors.address}>
                <Textarea
                  id="checkout-address"
                  className="min-h-[4.5rem]"
                  rows={2}
                  name="address"
                  {...invalidProps("checkout-address", fieldErrors.address)}
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    clearError("address");
                  }}
                  autoComplete="street-address"
                  required
                />
              </Field>
            </>
          )}
        </div>

        <div
          className="mt-8 space-y-2 border-t border-stone-200 pt-6 text-sm"
          aria-live="polite"
        >
          <div className="flex justify-between">
            <span className="text-stone-600">Subtotal</span>
            <span>{formatNgn(totals?.subtotalKobo ?? subtotal)}</span>
          </div>
          {!pickup && (totals || feeNeedsState) ? (
            <div className="flex justify-between">
              <span className="text-stone-600">Delivery</span>
              <span>
                {!totals
                  ? "Choose a state"
                  : totals.deliveryFeeKobo > 0
                    ? formatNgn(totals.deliveryFeeKobo)
                    : "Free"}
              </span>
            </div>
          ) : null}
          <div className="flex justify-between font-medium text-stone-900">
            <span>Total</span>
            <span>{totals ? formatNgn(totals.totalKobo) : "—"}</span>
          </div>
        </div>

        {error ? (
          <p className="mt-4 text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          className="mt-6 w-full"
          disabled={busy}
          aria-busy={busy}
        >
          {busy
            ? "Redirecting to Paystack…"
            : totals
              ? `Pay ${formatNgn(totals.totalKobo)} with Paystack`
              : "Pay with Paystack"}
        </Button>
      </form>
      <p className="mt-4 text-center text-xs leading-relaxed text-stone-500">
        By paying, you agree to our{" "}
        <PlainLink href="/policies/terms" tone="muted">
          terms
        </PlainLink>
        ,{" "}
        <PlainLink href="/policies/shipping-delivery" tone="muted">
          delivery policy
        </PlainLink>
        , and{" "}
        <PlainLink href="/policies/returns" tone="muted">
          returns policy
        </PlainLink>
        .
      </p>
    </div>
  );
}

/** Links a field to its error message while there is one. */
function invalidProps(id: string, error?: string) {
  return {
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="block text-sm">
      <label htmlFor={id} className="font-medium text-stone-800">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
