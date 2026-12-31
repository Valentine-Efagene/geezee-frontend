"use client";

import { PlainLink } from "@/components/ui/plain-link";
import { plainLinkClassName } from "@/lib/plain-link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { useCart } from "@/components/cart-provider";
import { AddressCard } from "@/components/address-card";
import {
  AddressForm,
  emptyAddressForm,
  validateAddressForm,
  type AddressFormValue,
} from "@/components/address-form";
import { CheckoutSummary } from "@/components/checkout-summary";
import { PhoneField } from "@/components/phone-field";
import { PlanPicker } from "@/components/plan-picker";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { CheckoutSkeleton } from "@/components/ui/skeleton-layouts";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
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
import { ApiHttpError } from "@/lib/api";
import { formatApiError } from "@/lib/api-error";
import {
  fetchCustomerProfile,
  listCustomerAddresses,
  updateCustomerProfile,
  type CustomerAddress,
} from "@/lib/customer";
import { splitProfileName } from "@/lib/customer-shape";
import {
  fetchCheckoutSettings,
  fetchNgCities,
  fetchNgStates,
  fetchQuote,
  postCheckout,
  startOrderPayment,
  type CheckoutQuote,
  type GeoState,
} from "@/lib/checkout";
import {
  cartFingerprint,
  clearCheckoutIdempotencyKey,
  getCheckoutIdempotencyKey,
  savePendingCheckout,
  unpaidCheckout,
} from "@/lib/checkout-idempotency";
import {
  businessDays,
  deliveryTimeFor,
  type DeliveryTime,
} from "@/lib/delivery-times";
import { focusFirstError } from "@/lib/focus-first-error";
import {
  getPreOrderLines,
  getServerPreOrderLines,
  subscribePreOrder,
} from "@/lib/pre-order";
import { isValidNgPhone, phoneError, toE164 } from "@/lib/phone";

type Area = { stateCode: string; items: { name: string }[]; error?: string };
type Totals = {
  subtotalKobo: number;
  deliveryFeeKobo: number;
  totalKobo: number;
};

const STALE_ORDER = [
  "Order is cancelled",
  "Checkout idempotency key already used",
];

/** Keeps the address form's phone apart from the contact phone above it. */
const ADDRESS_ERROR = "address-";

function addressErrors(errors: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(errors)
      .filter(([key]) => key.startsWith(ADDRESS_ERROR))
      .map(([key, message]) => [key.slice(ADDRESS_ERROR.length), message]),
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutSkeleton lines={1} />}>
      <Checkout />
    </Suspense>
  );
}

function Checkout() {
  const preorder = useSearchParams().has("preorder");
  const { lines: bagLines } = useCart();
  const preOrderLines = useSyncExternalStore(
    subscribePreOrder,
    getPreOrderLines,
    getServerPreOrderLines,
  );
  const lines = preorder ? preOrderLines : bagLines;
  const { session, authReady } = useAuth();
  const signedIn = Boolean(session);

  const [defaultFeeKobo, setDefaultFeeKobo] = useState<number | null>(null);
  const [pickupAddress, setPickupAddress] = useState<string | null>(null);
  const [deliveryTimes, setDeliveryTimes] = useState<DeliveryTime[]>([]);
  const [wantsPickup, setWantsPickup] = useState(false);
  const [states, setStates] = useState<GeoState[]>([]);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [settingsReady, setSettingsReady] = useState(false);
  const [stateCode, setStateCode] = useState("");
  const [area, setArea] = useState<Area | null>(null);
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [typedName, setName] = useState<string | null>(null);
  const [typedEmail, setEmail] = useState<string | null>(null);
  const [typedPhone, setPhone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [quoted, setQuoted] = useState<{ bag: string; quote: CheckoutQuote } | null>(
    null,
  );
  const [quoteAttempt, setQuoteAttempt] = useState(0);
  const [planId, setPlanId] = useState("full");

  const [profilePhone, setProfilePhone] = useState<string | null>(null);
  const [profileName, setProfileName] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [addressBookReady, setAddressBookReady] = useState(false);
  const [addressBookAvailable, setAddressBookAvailable] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );
  const [usingDifferent, setUsingDifferent] = useState(false);
  const [saveAddress, setSaveAddress] = useState(true);
  const [inlineForm, setInlineForm] = useState<AddressFormValue>(
    emptyAddressForm(),
  );
  const [addingPhone, setAddingPhone] = useState(false);
  const [phoneDraft, setPhoneDraft] = useState("");
  const [phoneSaveBusy, setPhoneSaveBusy] = useState(false);

  const pickup = wantsPickup && pickupAddress !== null;
  const selectedSaved = addresses.find((a) => a.id === selectedAddressId) ?? null;
  const useSaved =
    signedIn &&
    addressBookAvailable &&
    !pickup &&
    !usingDifferent &&
    Boolean(selectedSaved);

  const deliveryStateCode = useSaved
    ? (selectedSaved?.stateCode ??
      states.find((s) => s.name === selectedSaved?.state)?.code ??
      "")
    : usingDifferent && signedIn && addressBookAvailable
      ? inlineForm.stateCode
      : stateCode;

  const bag = `${preorder ? "preorder|" : ""}${pickup ? "pickup" : `delivery:${deliveryStateCode}`}|${cartFingerprint(lines)}`;
  const name = typedName ?? profileName ?? session?.name ?? "";
  const email = typedEmail ?? session?.email ?? "";
  const cities = area?.stateCode === stateCode ? area.items : [];
  const citiesError = area?.stateCode === stateCode ? area.error : undefined;
  const contactPhone = typedPhone ?? profilePhone ?? "";
  /** Their account has no number we can use. One being changed below is checked when they pay. */
  const needsPhone =
    signedIn && !isValidNgPhone(profilePhone ?? "") && !isValidNgPhone(contactPhone);

  useEffect(() => {
    let stale = false;
    Promise.all([fetchCheckoutSettings(), fetchNgStates()])
      .then(([settings, ng]) => {
        if (stale) return;
        setDefaultFeeKobo(settings.defaultDeliveryFeeKobo);
        setPickupAddress(settings.pickupAddress);
        setDeliveryTimes(settings.deliveryTimes ?? []);
        setStates(ng.items);
        setSettingsReady(true);
      })
      .catch(() => {
        if (!stale) setLoadFailed(true);
      });
    return () => {
      stale = true;
    };
  }, [loadAttempt]);

  useEffect(() => {
    if (!authReady || !session) {
      return;
    }
    let stale = false;
    Promise.all([
      fetchCustomerProfile().catch(() => null),
      listCustomerAddresses().catch(() => null),
    ]).then(([profile, list]) => {
      if (stale) return;
      if (profile) {
        setProfilePhone(profile.phone);
        setProfileName(profile.name);
        const names = splitProfileName(profile.name ?? session.name);
        setInlineForm(
          emptyAddressForm({
            firstName: names.firstName,
            lastName: names.lastName,
            phone: profile.phone ?? "",
            isDefault: !list?.length,
          }),
        );
      }
      if (list) {
        setAddressBookAvailable(true);
        setAddresses(list);
        const preferred = list.find((a) => a.isDefault) ?? list[0] ?? null;
        setSelectedAddressId(preferred?.id ?? null);
        setUsingDifferent(list.length === 0);
      } else {
        setAddressBookAvailable(false);
      }
      setAddressBookReady(true);
    });
    return () => {
      stale = true;
    };
  }, [authReady, session]);

  useEffect(() => {
    if (!stateCode) return;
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
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) setBusy(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const subtotal = cartSubtotalKobo(lines);
  const deliveryState = states.find((s) => s.code === deliveryStateCode);
  const feeNeedsState =
    !pickup &&
    !deliveryState &&
    states.some((s) => (s.deliveryFeeKobo ?? defaultFeeKobo) !== defaultFeeKobo);
  const feeKobo = pickup
    ? 0
    : feeNeedsState
      ? null
      : (deliveryState?.deliveryFeeKobo ?? defaultFeeKobo);
  const quote = quoted?.bag === bag ? quoted.quote : null;
  const plans = quote?.plans ?? [];
  const plan = plans.find((p) => p.id === planId) ?? plans[0];
  const parts = Boolean(plan && plan.payments.length > 1);
  const totals: Totals | null =
    feeKobo === null
      ? null
      : quote && plan
        ? {
            subtotalKobo: plan.subtotalKobo,
            deliveryFeeKobo: quote.deliveryFeeKobo,
            totalKobo: plan.totalKobo,
          }
        : {
            subtotalKobo: subtotal,
            deliveryFeeKobo: feeKobo,
            totalKobo: subtotal + feeKobo,
          };
  // The bag has the prices for paying in full, and a pre-order the one for its cheapest plan.
  const pricesChanged = preorder
    ? plans.length > 0 && plans.every((p) => p.subtotalKobo !== subtotal)
    : Boolean(quote && quote.subtotalKobo !== subtotal);
  const stateName = deliveryState?.name ?? selectedSaved?.state ?? deliveryStateCode;
  const deliveryTime =
    !pickup && deliveryStateCode
      ? deliveryTimeFor(deliveryTimes, stateName)
      : undefined;

  // A new bag or address can change the price and the plans on offer. Until the answer comes, the bag's own prices show.
  const quoteState = pickup ? undefined : stateName || undefined;
  useEffect(() => {
    if (!settingsReady || !lines.length) return;
    let stale = false;
    fetchQuote({
      lines: lines.map(({ variantId, quantity }) => ({ variantId, quantity })),
      pickup,
      state: quoteState,
      preorder: preorder || undefined,
    })
      .then((next) => {
        if (stale) return;
        setQuoted({ bag, quote: next });
        if (preorder && next.plans.length === 0)
          setError("This piece cannot be pre-ordered any more. It may be back in stock.");
      })
      // Checkout says what is wrong, such as a piece that has gone. A pre-order cannot go on without its plan.
      .catch((err) => {
        if (stale || !preorder) return;
        setError(
          formatApiError(
            err instanceof Error ? err.message : "",
            "Could not load how to pay. Reload the page to try again.",
          ),
        );
      });
    return () => {
      stale = true;
    };
    // `bag` stands for the lines, pickup, state and whether it is a pre-order.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bag, quoteState, settingsReady, quoteAttempt]);

  const payDisabled = busy || (preorder && !plan) || needsPhone || (signedIn && !addressBookReady);

  function clearError(field: string) {
    setFieldErrors((errors) =>
      Object.fromEntries(
        Object.entries(errors).filter(([key]) => key !== field),
      ),
    );
  }

  async function saveMissingPhone() {
    const err = phoneError(phoneDraft);
    if (err) {
      setFieldErrors({ "missing-phone": err });
      focusFirstError({ "missing-phone": err }, "checkout-");
      return;
    }
    setPhoneSaveBusy(true);
    try {
      const saved = await updateCustomerProfile({
        phone: toE164(phoneDraft),
      });
      const next = saved.phone ?? toE164(phoneDraft);
      setProfilePhone(next);
      setPhone(next);
      setAddingPhone(false);
    } catch (e) {
      setError(
        formatApiError(
          e instanceof Error ? e.message : "",
          "Could not save your phone number",
        ),
      );
    } finally {
      setPhoneSaveBusy(false);
    }
  }

  async function placeOrder() {
    const names = splitProfileName(name);
    const delivery = pickup || useSaved
      ? undefined
      : usingDifferent && addressBookAvailable
        ? {
            country: "Nigeria",
            state:
              states.find((s) => s.code === inlineForm.stateCode)?.name ??
              inlineForm.stateCode,
            city: inlineForm.city,
            address: inlineForm.street.trim(),
            landmark: inlineForm.landmark.trim() || undefined,
            recipientFirstName: inlineForm.firstName.trim(),
            recipientLastName: inlineForm.lastName.trim(),
            phone: toE164(inlineForm.phone),
            whatsappNumber: inlineForm.whatsapp.trim()
              ? toE164(inlineForm.whatsapp)
              : undefined,
          }
        : {
            country: "Nigeria",
            state: stateName,
            city,
            address: address.trim().replace(/\s*\n\s*/g, ", "),
            recipientFirstName: names.firstName,
            recipientLastName: names.lastName,
            phone: toE164(contactPhone),
          };

    const checkout = await postCheckout({
      customerName: name.trim(),
      customerPhone: toE164(contactPhone),
      customerEmail: email.trim(),
      pickup,
      delivery,
      addressId: useSaved ? selectedSaved?.id : undefined,
      saveAddress:
        !pickup && usingDifferent && addressBookAvailable
          ? saveAddress
          : undefined,
      lines: lines.map((l) => ({
        variantId: l.variantId,
        quantity: l.quantity,
      })),
      idempotencyKey: getCheckoutIdempotencyKey(lines),
      planId: plan?.id,
      expectedTotalKobo: totals?.totalKobo,
      ...unpaidCheckout(),
    });
    savePendingCheckout({
      orderId: checkout.orderId,
      phone: contactPhone,
      paymentAccessToken: checkout.paymentAccessToken,
      lines,
    });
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
  }

  async function onPay(e: React.FormEvent) {
    e.preventDefault();
    if (busy || needsPhone) return;
    setError(null);
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Enter a valid email";
    const badPhone = phoneError(contactPhone);
    if (badPhone) next.phone = badPhone;
    if (!pickup) {
      if (useSaved) {
        if (!selectedSaved) next.address = "Choose a delivery address";
      } else if (usingDifferent && addressBookAvailable) {
        for (const [key, message] of Object.entries(validateAddressForm(inlineForm)))
          next[`${ADDRESS_ERROR}${key}`] = message;
      } else {
        if (!stateCode) next.state = "Choose a state";
        if (!city) next.city = "Choose an area";
        if (!address.trim()) next.address = "Enter your street address";
      }
    }
    setFieldErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(next, "checkout-");
      return;
    }

    setBusy(true);
    try {
      try {
        await placeOrder();
      } catch (err) {
        if (!(err instanceof Error && STALE_ORDER.includes(err.message)))
          throw err;
        clearCheckoutIdempotencyKey(lines);
        await placeOrder();
      }
    } catch (err) {
      if (err instanceof ApiHttpError && err.code === "PREVIOUS_ORDER_PAID") {
        // Shows that order, and takes what it bought out of the bag.
        window.location.href = `/checkout/complete?orderId=${unpaidCheckout().previousOrderId}`;
        return;
      }
      // The new prices or plans are on screen before they try again.
      if (
        err instanceof ApiHttpError &&
        ["PRICE_CHANGED", "PLAN_UNAVAILABLE"].includes(err.code ?? "")
      ) {
        setQuoteAttempt((n) => n + 1);
      }
      setError(
        formatApiError(
          err instanceof Error ? err.message : "",
          "Checkout failed",
        ),
      );
      setBusy(false);
    }
  }

  const checkoutLoading = !settingsReady && !loadFailed;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4">
        <EmptyState
          framed
          className="min-h-[min(50vh,360px)]"
          title={preorder ? "Nothing to pre-order" : "Your bag is empty"}
          description={
            preorder
              ? "Choose the piece again from its page."
              : "Add a unit before checkout."
          }
          action={{ label: "Shop now", href: "/shop" }}
        />
      </div>
    );
  }

  if (checkoutLoading || (signedIn && !addressBookReady)) {
    return <CheckoutSkeleton lines={lines.length} />;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10 lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-x-12">
      <CheckoutSummary
        lines={lines}
        prices={plan?.lines ?? quote?.lines}
        preorder={preorder}
        className="mb-8 lg:sticky lg:top-34 lg:order-last lg:mb-0"
      />
      <div>
      <h1 className="font-serif text-3xl text-stone-900">
        {preorder ? "Pre-order" : "Checkout"}
      </h1>
      <p className="mt-2 text-sm text-stone-600">
        {signedIn ? (
          "Choose a saved address or enter a different one."
        ) : (
          <>
            Guest checkout — no account required.{" "}
            <PlainLink href="/login" tone="emphasis">
              Sign in
            </PlainLink>{" "}
            to link this order to your profile.
          </>
        )}
      </p>

      {loadFailed ? (
        <p className="mt-6 text-sm text-red-700" role="alert">
          Delivery options did not load.{" "}
          <button
            type="button"
            className={plainLinkClassName({ tone: "default" })}
            onClick={() => {
              setLoadFailed(false);
              setSettingsReady(false);
              setLoadAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </p>
      ) : null}

      {needsPhone ? (
        <div className="mt-6 border border-stone-200 bg-white p-4">
          <p className="text-sm font-medium text-stone-900">
            Add a phone number before you pay
          </p>
          <p className="mt-1 text-sm text-stone-600">
            We use it for delivery updates. Older accounts and Google sign-in
            may not have one yet.
          </p>
          {addingPhone ? (
            <div className="mt-4 space-y-3">
              <PhoneField
                id="checkout-missing-phone"
                value={phoneDraft}
                error={fieldErrors["missing-phone"]}
                onChange={(value) => {
                  setPhoneDraft(value);
                  clearError("missing-phone");
                }}
              />
              <Button
                type="button"
                disabled={phoneSaveBusy}
                onClick={() => void saveMissingPhone()}
              >
                <SpinnerButtonContent pending={phoneSaveBusy} label="Saving phone">
                  Save phone
                </SpinnerButtonContent>
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              className="mt-4"
              onClick={() => setAddingPhone(true)}
            >
              Add phone number
            </Button>
          )}
        </div>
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
          <PhoneField
            id="checkout-phone"
            label="Phone (WhatsApp)"
            value={contactPhone}
            error={fieldErrors.phone}
            onChange={(value) => {
              setPhone(value);
              clearError("phone");
            }}
          />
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
          ) : signedIn && addressBookAvailable ? (
            <div className="space-y-3">
              <p className="text-sm font-medium text-stone-800">
                Shipping address
              </p>
              {addresses.length > 0 && !usingDifferent ? (
                <div className="grid gap-3">
                  {addresses.map((item) => (
                    <AddressCard
                      key={item.id}
                      address={item}
                      selected={item.id === selectedAddressId}
                      onSelect={() => setSelectedAddressId(item.id)}
                    />
                  ))}
                </div>
              ) : null}
              {usingDifferent ? (
                <div className="border border-stone-200 bg-white p-4">
                  <AddressForm
                    idPrefix="checkout-address"
                    value={inlineForm}
                    onChange={setInlineForm}
                    showDefault={false}
                    fieldErrors={addressErrors(fieldErrors)}
                  />
                  <div className="mt-4">
                    <CheckboxField
                      id="checkout-saveAddress"
                      label="Save to my addresses"
                      checked={saveAddress}
                      onCheckedChange={setSaveAddress}
                    />
                  </div>
                  {addresses.length > 0 ? (
                    <button
                      type="button"
                      className={`mt-3 text-sm ${plainLinkClassName({ tone: "default" })}`}
                      onClick={() => setUsingDifferent(false)}
                    >
                      Use a saved address
                    </button>
                  ) : null}
                </div>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setUsingDifferent(true)}
                >
                  Use a different address
                </Button>
              )}
            </div>
          ) : (
            <>
              <Field id="checkout-state" label="State" error={fieldErrors.state}>
                <Select
                  name="state"
                  autoComplete="address-level1"
                  value={stateCode}
                  onValueChange={(v) => {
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
          {plan && (preorder || plans.length > 1) ? (
            <PlanPicker
              plans={plans}
              value={plan.id}
              disabled={busy}
              onChange={(id) => {
                setPlanId(id);
                setError(null);
              }}
            />
          ) : null}
        </div>

        <div
          className="mt-8 space-y-2 border-t border-stone-200 pt-6 text-sm"
          aria-live="polite"
        >
          <div className="flex justify-between">
            <span className="text-stone-600">Subtotal</span>
            <span className="font-medium">{formatNgn(totals?.subtotalKobo ?? subtotal)}</span>
          </div>
          {!pickup && (totals || feeNeedsState) ? (
            <div className="flex justify-between">
              <span className="text-stone-600">Delivery</span>
              <span className={totals ? "font-medium" : undefined}>
                {!totals
                  ? "Choose a state"
                  : totals.deliveryFeeKobo > 0
                    ? formatNgn(totals.deliveryFeeKobo)
                    : "Free"}
              </span>
            </div>
          ) : null}
          {deliveryTime ? (
            <div className="flex justify-between gap-4">
              <span className="text-stone-600">Expected delivery</span>
              <span className="text-right">
                {businessDays(deliveryTime)} after {preorder
                  ? "it arrives and is paid for"
                  : parts
                    ? "the last payment"
                    : "payment"}
              </span>
            </div>
          ) : null}
          <div className="flex justify-between font-medium text-stone-900">
            <span>Total</span>
            <span>{totals ? formatNgn(totals.totalKobo) : "—"}</span>
          </div>
          {parts && totals ? (
            <div className="flex justify-between font-medium text-stone-900">
              <span>To pay today</span>
              <span>{formatNgn(plan.payments[0].amountKobo)}</span>
            </div>
          ) : null}
          {pricesChanged && totals ? (
            <p className="pt-2 text-stone-800">
              {preorder ? "The price has changed." : "Prices changed since you filled your bag."} The total is now{" "}
              {formatNgn(totals.totalKobo)}.
            </p>
          ) : null}
        </div>

        {error ? (
          <p className="mt-4 text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          className="mt-6 w-full"
          disabled={payDisabled}
          aria-busy={busy}
        >
          {busy
            ? "Redirecting to Paystack…"
            : totals && !(preorder && !plan)
              ? `Pay ${formatNgn(parts ? plan.payments[0].amountKobo : totals.totalKobo)} with Paystack`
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
    </div>
  );
}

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
