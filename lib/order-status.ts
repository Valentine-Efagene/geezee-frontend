import { formatNgn } from "./format.ts";

/** "part_paid" is an order with payments left. Nothing is sent until it is "paid". */
export type OrderStatus = "placed" | "part_paid" | "paid" | "cancelled";

const LABELS: Record<OrderStatus, string> = {
  placed: "Awaiting payment",
  part_paid: "Part paid",
  paid: "Paid",
  cancelled: "Cancelled",
};

export const orderStatusLabel = (status: string) =>
  LABELS[status as OrderStatus] ?? status;

export type Cancellation = {
  status: "requested" | "approved" | "declined";
  /** Null, with the note, unless the buyer is asking. */
  reason: string | null;
  note: string | null;
  requestedAt: string;
  decidedAt: string | null;
  /** The shop cancelled it, not the customer. */
  byShop?: boolean;
  /** Only the shop gets these two. */
  shopReason?: string | null;
  decidedBy?: string | null;
};

type Cancellable = {
  status: OrderStatus;
  cancellation?: Cancellation | null;
  refundedKobo?: number;
  plan?: { paidKobo: number; cancellationFeeKobo: number | null } | null;
};

/** A paid order the shop agreed to cancel stays "paid" in the books. */
export function isCancelled(order: Cancellable) {
  return (
    order.status === "cancelled" || order.cancellation?.status === "approved"
  );
}

/** What to tell the customer about cancelling, or null when there is nothing to say. */
export function cancellationMessage(order: Cancellable): string | null {
  if (order.status === "cancelled") {
    const { plan, refundedKobo = 0 } = order;
    if (!plan?.paidKobo) return "This order was cancelled.";
    const fee = plan.cancellationFeeKobo ?? 0;
    const kept = fee ? ` We kept a ${formatNgn(fee)} cancellation fee.` : "";
    return refundedKobo
      ? `This order was cancelled and ${formatNgn(refundedKobo)} refunded.${kept}`
      : plan.paidKobo > fee
        ? `This order was cancelled. Your refund is on its way.${kept}`
        : `This order was cancelled.${kept}`;
  }
  switch (order.cancellation?.status) {
    case "requested":
      return "You asked to cancel this order. We will email you our answer.";
    case "approved":
      return order.refundedKobo
        ? `This order was cancelled and ${formatNgn(order.refundedKobo)} refunded.`
        : "This order was cancelled. Your refund is on its way.";
    case "declined":
      return "We could not cancel this order, so it is going ahead.";
    default:
      return null;
  }
}
