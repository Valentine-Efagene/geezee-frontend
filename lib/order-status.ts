import { formatNgn } from "./format.ts";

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
  status: "placed" | "paid" | "cancelled";
  cancellation?: Cancellation | null;
  refundedKobo?: number;
};

/** A paid order the shop agreed to cancel stays "paid" in the books. */
export function isCancelled(order: Cancellable) {
  return (
    order.status === "cancelled" || order.cancellation?.status === "approved"
  );
}

/** What to tell the customer about cancelling, or null when there is nothing to say. */
export function cancellationMessage(order: Cancellable): string | null {
  if (order.status === "cancelled") return "This order was cancelled.";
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
