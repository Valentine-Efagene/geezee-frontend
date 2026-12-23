import { apiFetch } from "./api";
import type { Tracking } from "./delivery";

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
  customerName: string;
  customerEmail: string;
  subtotalKobo: number;
  deliveryFeeKobo: number;
  totalKobo: number;
  createdAt: string;
  delivery: {
    state: string;
    city: string;
    address: string;
    line: string;
  } | null;
  items: OrderItem[];
  pickup: boolean;
  pickupAddress: string | null;
  tracking: Tracking | null;
};

export function fetchMyOrders() {
  return apiFetch<CustomerOrder[]>("/orders/mine");
}