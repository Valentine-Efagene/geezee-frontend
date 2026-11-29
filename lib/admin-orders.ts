import { apiFetch } from "./api";
import type { JournalEntry } from "./admin-finance";

export type AdminOrderDetail = {
  id: string;
  orderNumber: string;
  status: string;
  createdAt: string;
  paidAt: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  delivery: {
    state: string | null;
    city: string | null;
    address: string | null;
    line: string | null;
  } | null;
  items: {
    productName: string;
    variantLabel: string;
    quantity: number;
    unitPriceKobo: number;
    lineTotalKobo: number;
  }[];
  subtotalKobo: number;
  deliveryFeeKobo: number;
  totalKobo: number;
  paystackReference: string;
  paystackTransactionId: string | null;
  refunds: {
    id: string;
    productRefundKobo: number;
    shippingRefundKobo: number;
    withheldProductKobo: number;
    note: string | null;
    createdAt: string;
  }[];
  refundCaps: {
    productRefundedKobo: number;
    shippingRefundedKobo: number;
    productRemainingKobo: number;
    shippingRemainingKobo: number;
  } | null;
  journal: JournalEntry[];
};

export function fetchAdminOrder(orderId: string) {
  return apiFetch<AdminOrderDetail>(
    `/admin/orders/${encodeURIComponent(orderId)}`,
  );
}