import { apiFetch } from "./api";
import type { Tracking } from "./delivery";
import type { DeliveryEstimate } from "./delivery-times";

export type OrderItem = {
  productName: string;
  variantLabel: string;
  quantity: number;
  unitPriceKobo: number;
};

export type CustomerOrder = {
  id: string;
  orderNumber: string;
  status: "placed" | "paid" | "cancelled";
  /** Null, with the email and street, when only the phone was given. */
  customerName: string | null;
  customerEmail: string | null;
  subtotalKobo: number;
  deliveryFeeKobo: number;
  totalKobo: number;
  createdAt: string;
  paidAt: string | null;
  delivery: {
    state: string;
    city: string;
    address: string | null;
    line: string;
    recipientFirstName: string | null;
    recipientLastName: string | null;
  } | null;
  items: OrderItem[];
  pickup: boolean;
  pickupAddress: string | null;
  tracking: Tracking | null;
  /** Null for pickup, and once there is nothing left to wait for. */
  deliveryEstimate: DeliveryEstimate | null;
};

/** What proves an order is yours: the token from checkout, or the phone. A signed-in owner needs neither. */
export type OrderProof = { phone?: string; paymentAccessToken?: string };

export function viewOrder(reference: string, proof: OrderProof) {
  return apiFetch<CustomerOrder>("/orders/view", {
    method: "POST",
    body: JSON.stringify({ reference, ...proof }),
  });
}

export function fetchMyOrders() {
  return apiFetch<CustomerOrder[]>("/orders/mine");
}