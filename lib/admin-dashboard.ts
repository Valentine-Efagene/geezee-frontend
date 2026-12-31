import { apiFetch } from "./api";
import type { DeliveryStatus } from "./delivery";

export type AdminDashboard = {
  generatedAt: string;
  today: {
    /** Collected less refunds, as on the finance summary. */
    netRevenueKobo: number;
    collectedKobo: number;
    refundsKobo: number;
    paidOrderCount: number;
  };
  awaitingPayment: { count: number; totalKobo: number };
  toFulfil: number;
  lowStock: {
    variantId: string;
    productId: string;
    sku: string;
    label: string;
    stock: number;
    productName: string;
  }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    status: string;
    customerName: string;
    locationLine: string;
    itemsSummary: string;
    totalKobo: number;
    createdAt: string;
    deliveryStatus: DeliveryStatus | null;
  }[];
  topProductsMonth: {
    productName: string;
    unitsSold: number;
    revenueKobo: number;
  }[];
  /** Orders late for longer than their plan allows. */
  lapsedPlans?: number;
  /** People who have paid towards a piece the shop does not have. */
  toStock?: number;
  cancellationRequests?: {
    orderId: string;
    orderNumber: string;
    customerName: string;
    totalKobo: number;
    reason: string | null;
    requestedAt: string;
  }[];
};

export function fetchAdminDashboard() {
  return apiFetch<AdminDashboard>("/admin/dashboard");
}