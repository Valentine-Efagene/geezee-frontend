import { apiFetch } from "./api";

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

export async function fetchOrderByReference(reference: string, phone: string) {
  const q = new URLSearchParams({ phone });
  return apiFetch<{
    id: string;
    orderNumber: string;
    status: string;
    totalKobo: number;
  }>(`/orders/by-reference/${encodeURIComponent(reference)}?${q}`);
}