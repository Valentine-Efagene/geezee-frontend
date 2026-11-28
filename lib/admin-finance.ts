import { apiFetch } from "./api";

export type FinanceSummary = {
  grossProductRevenueKobo: number;
  grossShippingRevenueKobo: number;
  productRefundsKobo: number;
  shippingRefundsKobo: number;
  netProductKobo: number;
  netShippingKobo: number;
  netTotalKobo: number;
  withheldRestockingKobo: number;
  cashOutRefundsKobo: number;
  paystackClearingBalanceKobo: number;
  bankAndCashBalanceKobo: number;
};

export type JournalEntry = {
  id: string;
  reference: string;
  kind: string;
  postedAt: string;
  description: string | null;
  lines: {
    accountCode: string;
    accountName: string;
    debitKobo: number;
    creditKobo: number;
  }[];
};

export type PaidOrderRow = {
  id: string;
  customerName: string;
  customerPhone: string;
  subtotalKobo: number;
  deliveryFeeKobo: number;
  totalKobo: number;
  createdAt: string;
};

export type RefundContext = {
  orderId: string;
  subtotalKobo: number;
  deliveryFeeKobo: number;
  totalKobo: number;
  productRefundedKobo: number;
  shippingRefundedKobo: number;
  productRemainingKobo: number;
  shippingRemainingKobo: number;
};

export function formatKobo(kobo: number): string {
  return `₦${(kobo / 100).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export async function fetchFinanceSummary() {
  return apiFetch<FinanceSummary>("/admin/finance/summary");
}

export async function fetchJournal() {
  return apiFetch<JournalEntry[]>("/admin/finance/journal");
}

export async function fetchPaidOrders() {
  return apiFetch<PaidOrderRow[]>("/admin/orders");
}

export async function fetchRefundContext(orderId: string) {
  return apiFetch<RefundContext>(
    `/admin/orders/${encodeURIComponent(orderId)}/refund-context`,
  );
}

export type CreateRefundBody =
  | {
      orderId: string;
      productRefundKobo: number;
      shippingRefundKobo: number;
      note?: string;
    }
  | {
      orderId: string;
      productDeductionPercent: number;
      shippingRefundKobo: number;
      note?: string;
    }
  | {
      orderId: string;
      productDeductionKobo: number;
      shippingRefundKobo: number;
      note?: string;
    };

export async function createRefund(body: CreateRefundBody) {
  return apiFetch<{ refundId: string }>("/admin/finance/refunds", {
    method: "POST",
    body: JSON.stringify(body),
  });
}