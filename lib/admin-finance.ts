import { apiFetch } from "./api";
import type { DeliveryStatus } from "./delivery";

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
  refundCount: number;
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

export type OrderRefundStatus = "paid" | "partial_refund" | "refunded";

/** Money has only gone back to the customer once a refund is processed. */
export type RefundProgress =
  | "pending"
  | "processing"
  | "processed"
  | "failed"
  | "needs_attention";

export type PaidOrderRow = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  subtotalKobo: number;
  deliveryFeeKobo: number;
  totalKobo: number;
  paidAt: string;
  createdAt: string;
  itemsSummary: string;
  productRefundedKobo: number;
  shippingRefundedKobo: number;
  productRemainingKobo: number;
  shippingRemainingKobo: number;
  totalRemainingKobo: number;
  refundStatus: OrderRefundStatus;
  /** Null until something is recorded. */
  deliveryStatus: DeliveryStatus | null;
};

export type RefundListRow = {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  productRefundKobo: number;
  shippingRefundKobo: number;
  status: RefundProgress;
  note: string | null;
  createdAt: string;
};

export type LedgerAccountRow = {
  code: string;
  name: string;
  type: "asset" | "revenue" | "contra_revenue" | string;
  balanceKobo?: number;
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
  kind?: JournalEntry["kind"];
  accountCode?: string;
};

function financeQuery(
  range?: FinanceRange,
  extra?: Record<string, string | undefined>,
): string {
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
  if (range?.kind) params.set("kind", range.kind);
  if (range?.accountCode) params.set("accountCode", range.accountCode);
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      if (v) params.set(k, v);
    }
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

/** Sends real money back through Paystack. */
export async function createRefund(body: CreateRefundBody) {
  return apiFetch<{ refundId: string; status: RefundProgress }>(
    "/admin/finance/refunds",
    {
      method: "POST",
      body: JSON.stringify({ ...body, method: "PAYSTACK" }),
    },
  );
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

export async function fetchRefundList(range?: FinanceRange) {
  return apiFetch<RefundListRow[]>(
    `/admin/finance/refunds${financeQuery(range)}`,
  );
}

export async function fetchSettlements() {
  return apiFetch<JournalEntry[]>("/admin/finance/settlements");
}

export async function fetchLedgerAccounts() {
  return apiFetch<LedgerAccountRow[]>("/admin/finance/accounts");
}