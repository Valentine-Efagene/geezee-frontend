import { apiFetch, publicApiFetch } from "./api";
import type { DeliveryEstimate } from "./delivery-times";
import type { Cancellation } from "./order-status";
import type {
  BuyerActions,
  CustomerOrder,
  OrderItem,
  OrderProof,
} from "./orders";

/** In the order they normally happen. */
export const DELIVERY_STATUSES = [
  { value: "preparing", label: "Preparing" },
  { value: "shipped", label: "Shipped" },
  { value: "out_for_delivery", label: "Out for delivery" },
  { value: "failed", label: "Delivery attempt failed" },
  { value: "returned_to_store", label: "Returned to store" },
  { value: "delivered", label: "Delivered" },
  { value: "ready_for_pickup", label: "Ready for pickup" },
  { value: "picked_up", label: "Picked up" },
] as const;

export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number]["value"];

export function isPickupStatus(status: DeliveryStatus | null | undefined) {
  return status === "ready_for_pickup" || status === "picked_up";
}

/** The customer has it. */
export function isFulfilled(tracking: Tracking | null) {
  return tracking?.status === "delivered" || tracking?.status === "picked_up";
}

export type Courier = {
  riderName: string | null;
  riderPhone: string | null;
  company: string | null;
  trackingNumber: string | null;
};

export type Tracking = {
  status: DeliveryStatus;
  statusHeadline?: string | null;
  /** Four digits — shown to the customer while out for delivery. */
  deliveryCode?: string | null;
  /** Customers only get this while the parcel is on its way. */
  courier: Courier | null;
  /** Newest first. */
  events: DeliveryEvent[];
  /** Only the shop gets this. Null when there is no link. */
  riderLink?: RiderLink | null;
};

export type RiderLink = {
  issuedAt: string | null;
  openedAt: string | null;
  confirmedAt: string | null;
  /** After too many wrong codes. */
  locked: boolean;
};

export type DeliveryEvent = {
  status: DeliveryStatus;
  note: string | null;
  createdAt: string;
  /** Only the shop gets this. */
  reason?: string | null;
  correction?: boolean;
  /** YYYY-MM-DD, after a failed attempt. */
  retryOn?: string | null;
};

/** What an admin may pick next, and what a correction may change the status to. */
export type DeliveryChoices = {
  next: DeliveryStatus[];
  corrections: DeliveryStatus[];
};

export type TrackedOrder = {
  orderNumber: string;
  status: CustomerOrder["status"];
  createdAt: string;
  paidAt: string | null;
  items: OrderItem[];
  pickup: boolean;
  pickupAddress: string | null;
  tracking: Tracking | null;
  deliveryEstimate: DeliveryEstimate | null;
  actions?: BuyerActions | null;
  cancellation?: Cancellation | null;
  refundedKobo?: number;
  plan?: CustomerOrder["plan"];
};

export type DeliveryRow = {
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  pickup: boolean;
  addressLine: string;
  itemsSummary: string;
  paidAt: string;
  status: DeliveryStatus | null;
  riderName: string | null;
  riderPhone: string | null;
  company: string | null;
  cancellationRequested?: boolean;
};

export type DeliveryUpdate = {
  status: DeliveryStatus;
  riderName: string;
  riderPhone: string;
  company: string;
  trackingNumber: string;
  note: string;
  reason: string;
  deliveryCode: string;
  retryOn: string;
};

export type DeliveryCorrection = {
  status: DeliveryStatus;
  reason: string;
  emailCustomer: boolean;
  riderName?: string;
  riderPhone?: string;
  company?: string;
  trackingNumber?: string;
};

export type SavedDelivery = {
  delivery: Tracking;
  /** Null when the customer was not to be told. */
  emailed: boolean | null;
  /** Private link for the rider, shown once: share off-platform (WhatsApp, etc.). */
  riderHandoffUrl: string | null;
  choices: DeliveryChoices;
};

export function deliveryLabel(status: DeliveryStatus | null) {
  return (
    DELIVERY_STATUSES.find((s) => s.value === status)?.label ?? "Not started"
  );
}

export function trackOrder(orderNumber: string, proof: OrderProof) {
  return apiFetch<TrackedOrder>("/orders/track", {
    method: "POST",
    body: JSON.stringify({ orderNumber, ...proof }),
  });
}

export function fetchDeliveries(done: boolean) {
  return apiFetch<DeliveryRow[]>(`/admin/deliveries?done=${done}`);
}

export function saveDelivery(orderId: string, update: DeliveryUpdate) {
  return apiFetch<SavedDelivery>(
    `/admin/orders/${encodeURIComponent(orderId)}/delivery`,
    { method: "PUT", body: JSON.stringify(update) },
  );
}

/** Puts a wrong status right, whatever it was. */
export function correctDelivery(orderId: string, correction: DeliveryCorrection) {
  return apiFetch<SavedDelivery>(
    `/admin/orders/${encodeURIComponent(orderId)}/delivery/correction`,
    { method: "POST", body: JSON.stringify(correction) },
  );
}

type RiderLinkChanged = { delivery: Tracking; riderHandoffUrl: string | null };

/** Ends the current link. The customer's code stays the same. */
export function newRiderLink(orderId: string) {
  return apiFetch<RiderLinkChanged>(
    `/admin/orders/${encodeURIComponent(orderId)}/delivery/rider-link`,
    { method: "POST" },
  );
}

export function revokeRiderLink(orderId: string) {
  return apiFetch<RiderLinkChanged>(
    `/admin/orders/${encodeURIComponent(orderId)}/delivery/rider-link`,
    { method: "DELETE" },
  );
}

/** Prefilled WhatsApp message — owner still sends manually. */
export function riderHandoffWhatsAppUrl(phone: string, handoffUrl: string) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  const text = encodeURIComponent(
    `Geezee delivery — confirm when the customer has the parcel: ${handoffUrl}`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

/** What a rider sees before confirming: no customer name, phone or street. */
export type RiderHandoff = {
  orderNumber: string;
  areaLabel: string;
  /** Set once this link was used. */
  confirmedAt?: string | null;
};

export function fetchRiderHandoff(token: string) {
  return publicApiFetch<RiderHandoff>(
    `/rider/handoff/${encodeURIComponent(token)}`,
  );
}

export function confirmRiderHandoff(token: string, code: string) {
  return publicApiFetch<{ orderNumber: string; confirmedAt: string }>(
    `/rider/handoff/${encodeURIComponent(token)}/confirm`,
    { method: "POST", body: JSON.stringify({ code }) },
  );
}
