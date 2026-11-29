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
  paidOrderCount: number;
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

/** Parse naira (major units) from admin input into integer kobo. */
export function parseNairaToKobo(naira: string): number {
  const normalized = naira.trim().replace(/,/g, "");
  if (!normalized) {
    throw new Error("Enter a refund amount in naira");
  }
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) {
    throw new Error("Invalid naira amount");
  }
  return Math.round(value * 100);
}

export type FinanceRange = {
  all?: boolean;
  from?: string;
  to?: string;
  journalLimit?: number;
};

function financeQuery(range?: FinanceRange): string {
  const params = new URLSearchParams();
  if (range?.all) {
    params.set("all", "1");
  } else {
    if (range?.from) params.set("from", range.from);
    if (range?.to) params.set("to", range.to);
  }
  if (range?.journalLimit) {
    params.set("limit", String(range.journalLimit));
  }
  if (!params.toString()) return "";
  return `?${params.toString()}`;
}

export async function fetchFinanceSummary(range?: FinanceRange) {
  return apiFetch<FinanceSummary>(
    `/admin/finance/summary${financeQuery(range)}`,
  );
}

export async function fetchJournal(range?: FinanceRange) {
  return apiFetch<JournalEntry[]>(
    `/admin/finance/journal${financeQuery(range)}`,
  );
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

export type SyncSettlementsResult = {
  scanned: number;
  posted: number;
  duplicate: number;
  skipped: number;
};

export async function syncPaystackSettlements() {
  return apiFetch<SyncSettlementsResult>("/admin/finance/sync-settlements", {
    method: "POST",
  });
}