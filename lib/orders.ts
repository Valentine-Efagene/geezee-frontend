import { apiFetch } from "./api";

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
};

export function fetchMyOrders() {
  return apiFetch<CustomerOrder[]>("/orders/mine");
}