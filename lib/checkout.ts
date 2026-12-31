import { apiFetch } from "./api";
import type { DeliveryTime } from "./delivery-times";
import type { QuoteLine, QuotePlan } from "./payment-plans";

export type CheckoutDelivery = {
  country: string;
  state: string;
  city: string;
  address: string;
  landmark?: string;
  recipientFirstName?: string;
  recipientLastName?: string;
  phone?: string;
  whatsappNumber?: string;
};

export type CheckoutLine = {
  variantId: string;
  quantity: number;
};

export type CheckoutBody = {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  pickup: boolean;
  /** Left out for pickup. */
  delivery?: CheckoutDelivery;
  /** Saved address for a signed-in customer. */
  addressId?: string;
  /** When checking out with an inline address, also store it in the address book. */
  saveAddress?: boolean;
  lines: CheckoutLine[];
  idempotencyKey?: string;
  /** Left out to pay in full. */
  planId?: string;
  /** The total on screen. The API refuses the order when it comes to anything else. */
  expectedTotalKobo?: number;
  /** See `unpaidCheckout`. */
  previousOrderId?: string;
  previousPaymentAccessToken?: string;
};

export type CheckoutResult = {
  orderId: string;
  paymentAccessToken: string;
  subtotalKobo: number;
  deliveryFeeKobo: number;
  totalKobo: number;
};

export type PaymentStartResult = {
  checkoutUrl: string;
};

export type GeoState = {
  code: string;
  name: string;
  /** Null when the state uses the default fee. */
  deliveryFeeKobo: number | null;
};
export type GeoCity = { name: string };

export async function fetchCheckoutSettings() {
  return apiFetch<{
    defaultDeliveryFeeKobo: number;
    /** Null when the shop does not offer pickup. */
    pickupAddress: string | null;
    deliveryTimes: DeliveryTime[];
  }>("/settings/checkout");
}

export async function fetchNgStates() {
  return apiFetch<{ items: GeoState[] }>("/geo/NG/states");
}

export async function fetchNgCities(stateCode: string) {
  return apiFetch<{ items: GeoCity[] }>(
    `/geo/NG/${encodeURIComponent(stateCode)}/cities`,
  );
}

/** The prices are for paying in full. Each plan has its own. */
export type CheckoutQuote = {
  subtotalKobo: number;
  deliveryFeeKobo: number;
  lines: QuoteLine[];
  /** Paying in full comes first. */
  plans: QuotePlan[];
};

/** What a bag costs now, and the ways to pay for it. */
export function fetchQuote(body: {
  lines: CheckoutLine[];
  pickup?: boolean;
  state?: string;
  /** For a piece that is sold out or coming soon. Only pre-order plans come back. */
  preorder?: boolean;
}) {
  return apiFetch<CheckoutQuote>("/checkout/quote", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function postCheckout(body: CheckoutBody) {
  return apiFetch<CheckoutResult>("/checkout", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function startOrderPayment(
  orderId: string,
  paymentAccessToken: string,
) {
  return apiFetch<PaymentStartResult>(`/orders/${orderId}/payment`, {
    method: "POST",
    body: JSON.stringify({ paymentAccessToken }),
  });
}
