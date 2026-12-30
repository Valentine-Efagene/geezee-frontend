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
  events: { status: DeliveryStatus; note: string | null; createdAt: string }[];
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

/** `emailed` is null when nothing the customer is told about changed. */
export function saveDelivery(orderId: string, update: DeliveryUpdate) {
  return apiFetch<{
    delivery: Tracking;
    emailed: boolean | null;
    /** One-time private link for the rider — share off-platform (WhatsApp, etc.). */
    riderHandoffUrl: string | null;
  }>(`/admin/orders/${encodeURIComponent(orderId)}/delivery`, {
    method: "PUT",
    body: JSON.stringify(update),
  });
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
export type RiderHandoff = { orderNumber: string; areaLabel: string };

export function fetchRiderHandoff(token: string) {
  return publicApiFetch<RiderHandoff>(
    `/rider/handoff/${encodeURIComponent(token)}`,
  );
}

export function confirmRiderHandoff(token: string, code: string) {
  return publicApiFetch<{ delivered: boolean; message: string }>(
    `/rider/handoff/${encodeURIComponent(token)}/confirm`,
    { method: "POST", body: JSON.stringify({ code }) },
  );
}
