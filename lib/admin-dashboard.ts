import { apiFetch } from "./api";

export type AdminDashboard = {
  generatedAt: string;
  today: { netRevenueKobo: number; paidOrderCount: number };
  awaitingPayment: { count: number; totalKobo: number };
  lowStock: {
    variantId: string;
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
  }[];
  topProductsMonth: {
    productName: string;
    unitsSold: number;
    revenueKobo: number;
  }[];
};

export function fetchAdminDashboard() {
  return apiFetch<AdminDashboard>("/admin/dashboard");
}