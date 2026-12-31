import { apiFetch } from "./api";
import type {
  JournalEntry,
  OrderRefundStatus,
  RefundProgress,
} from "./admin-finance";
import type { DeliveryChoices, Tracking } from "./delivery";
import type { Cancellation } from "./order-status";
import type { OrderPlan, PlanKind } from "./payment-plans";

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
    /** The usual price, when it was bought in a sale. */
    wasPriceKobo?: number | null;
    lineTotalKobo: number;
    imageUrl?: string | null;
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
    /** What is still kept of it. */
    restockingKeptKobo: number;
    status: RefundProgress;
    note: string | null;
    createdAt: string;
    /** When it reached the books. Null until then. */
    processedAt: string | null;
  }[];
  refundCaps: {
    productRefundedKobo: number;
    shippingRefundedKobo: number;
    productRemainingKobo: number;
    shippingRemainingKobo: number;
  } | null;
  /** Null until the order is paid. */
  refundStatus: OrderRefundStatus | null;
  journal: JournalEntry[];
  /** Null until Paystack has said what it charged. */
  paystackFeeKobo: number | null;
  /** Chosen at checkout: there is no address to deliver to. */
  pickup: boolean;
  tracking: Tracking | null;
  deliveryChoices: DeliveryChoices;
  cancellation: Cancellation | null;
  /** Not sent out yet, and nothing else is cancelling it. */
  canCancel: boolean;
  /** Null for an order paid in full. */
  plan?: OrderPlan | null;
  /** What cancelling now would keep and give back. Null unless it is part paid. */
  cancellationTerms?: { feeKobo: number; refundKobo: number } | null;
};

/** An order with payments left. */
export type PartPaidOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  itemsSummary: string;
  planName: string;
  planKind: PlanKind;
  totalKobo: number;
  paidKobo: number;
  outstandingKobo: number;
  nextAmountKobo: number | null;
  nextDueOn: string | null;
  late: boolean;
  /** Late for longer than the plan allows. */
  lapsed: boolean;
  createdAt: string;
  cancelling: boolean;
};

export const fetchPartPaidOrders = () =>
  apiFetch<PartPaidOrder[]>("/admin/orders/part-paid");

/** Lets go of an unpaid order's pieces, or refunds a paid one. The note is emailed to the customer. */
export function cancelAsShop(orderId: string, reason: string, note: string) {
  return apiFetch<AdminOrderDetail>(
    `/admin/orders/${encodeURIComponent(orderId)}/cancel`,
    {
      method: "POST",
      body: JSON.stringify({ reason, note: note.trim() || undefined }),
    },
  );
}

/** Approving refunds what is left on the order and puts its pieces back on sale. */
export function decideCancellation(
  orderId: string,
  approve: boolean,
  note: string,
) {
  return apiFetch<AdminOrderDetail>(
    `/admin/orders/${encodeURIComponent(orderId)}/cancellation`,
    {
      method: "POST",
      body: JSON.stringify({ approve, note: note.trim() || undefined }),
    },
  );
}

export function fetchAdminOrder(orderId: string) {
  return apiFetch<AdminOrderDetail>(
    `/admin/orders/${encodeURIComponent(orderId)}`,
  );
}