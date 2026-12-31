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
  /** What refunds in the period held back and the shop still keeps. It shrinks when that is refunded too. */
  restockingKeptKobo: number;
  cashOutRefundsKobo: number;
  paystackClearingBalanceKobo: number;
  bankAndCashBalanceKobo: number;
  paidOrderCount: number;
  paystackFeesKobo: number;
  /** Net revenue less Paystack fees. */
  netAfterFeesKobo: number;
  /** All time. Their fees are not in the books until a sync gets them from Paystack. */
  paymentsWithoutFeeCount: number;
  refundCount: number;
  /** Kept from orders cancelled part way through paying. Part of net revenue. */
  cancellationFeesKobo: number;
  /** All time. Paid towards orders with payments left, so not a sale yet. */
  depositsHeldKobo: number;
};

export type JournalEntry = {
  id: string;
  reference: string;
  kind: string;
  postedAt: string;
  description: string | null;
  metadata: {
    orderId?: string;
    /** On a payout: what Paystack took back for refunds, or below 0 when it returned some. */
    deductionKobo?: number;
  } | null;
  lines: {
    accountCode: string;
    accountName: string;
    debitKobo: number;
    creditKobo: number;
  }[];
};

/** A Lagos calendar day. */
export type DailyRevenue = {
  day: string;
  collectedKobo: number;
  refundsKobo: number;
  /** Below 0 when more was refunded than collected. */
  netRevenueKobo: number;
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
  restockingKeptKobo: number;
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
  restockingKeptKobo: number;
  status: RefundProgress;
  note: string | null;
  createdAt: string;
  /** When it reached the books. Null until then. */
  processedAt: string | null;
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

export { formatKobo } from "./format";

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

/** The last 7 days, oldest first, ending today. */
export async function fetchDailyRevenue() {
  return apiFetch<DailyRevenue[]>("/admin/finance/daily-revenue");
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
  feesRecorded: number;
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