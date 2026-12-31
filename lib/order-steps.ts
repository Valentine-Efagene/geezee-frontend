import type { DeliveryStatus, Tracking } from "./delivery";
import type { OrderStatus } from "./order-status";

type Step = { label: string; statuses: DeliveryStatus[] };

const DELIVERY: Step[] = [
  { label: "Preparing", statuses: ["preparing", "returned_to_store"] },
  // The rider still has a failed one, so it goes back to waiting for another try.
  { label: "Shipped", statuses: ["shipped", "failed"] },
  { label: "Out for delivery", statuses: ["out_for_delivery"] },
  { label: "Delivered", statuses: ["delivered"] },
];
const PICKUP: Step[] = [
  { label: "Preparing", statuses: ["preparing"] },
  { label: "Ready for pickup", statuses: ["ready_for_pickup"] },
  { label: "Picked up", statuses: ["picked_up"] },
];

export type OrderStep = {
  label: string;
  /** "current" is where the order is now, until it reaches the last step. */
  state: "done" | "current" | "pending";
  at: string | null;
};

/** `at` is null for a step not reached, or one the shop skipped. */
export function orderSteps(order: {
  status: OrderStatus;
  createdAt: string;
  paidAt: string | null;
  pickup: boolean;
  tracking: Tracking | null;
}): OrderStep[] {
  const steps = order.pickup ? PICKUP : DELIVERY;
  const paid = order.status === "paid";
  const reached = order.tracking
    ? steps.findIndex((s) => s.statuses.includes(order.tracking!.status))
    : -1;
  return [
    { label: "Placed", state: "done", at: order.createdAt },
    {
      label: "Paid",
      state: paid
        ? "done"
        : order.status === "part_paid"
          ? "current"
          : "pending",
      at: paid ? order.paidAt : null,
    },
    ...steps.map((step, i): OrderStep => {
      const started = paid && i <= reached;
      const current = started && i === reached && i < steps.length - 1;
      // Newest first, so this is the latest time it got here.
      const event = order.tracking?.events.find((e) =>
        step.statuses.includes(e.status),
      );
      return {
        label: step.label,
        state: current ? "current" : started ? "done" : "pending",
        at: started ? (event?.createdAt ?? null) : null,
      };
    }),
  ];
}
