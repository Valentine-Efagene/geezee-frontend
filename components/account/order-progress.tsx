import { cn } from "@/lib/cn";
import type { DeliveryStatus, Tracking } from "@/lib/delivery";

const DELIVERY_STEPS = [
  "Placed",
  "Paid",
  "Preparing",
  "Shipped",
  "Out for delivery",
  "Delivered",
];
const PICKUP_STEPS = [
  "Placed",
  "Paid",
  "Preparing",
  "Ready for pickup",
  "Picked up",
];

/** How far along its own list each status is. */
const STEP: Record<DeliveryStatus, number> = {
  preparing: 2,
  shipped: 3,
  // The rider still has it, so it goes back to waiting for another try.
  failed: 3,
  out_for_delivery: 4,
  delivered: 5,
  ready_for_pickup: 3,
  picked_up: 4,
};

export function OrderProgress({
  status,
  pickup,
  tracking,
}: {
  status: "placed" | "paid" | "cancelled";
  pickup: boolean;
  tracking: Tracking | null;
}) {
  const steps = pickup ? PICKUP_STEPS : DELIVERY_STEPS;
  const doneThrough =
    status !== "paid" ? 0 : tracking ? STEP[tracking.status] : 1;

  return (
    <ol className="flex flex-wrap gap-x-2 gap-y-3 sm:gap-x-0">
      {steps.map((label, i) => {
        const done = i <= doneThrough;
        return (
          <li
            key={label}
            className={cn(
              "flex min-w-[4.5rem] flex-1 flex-col items-start sm:items-center",
              i < steps.length - 1 && "sm:border-r sm:border-stone-200",
            )}
            aria-current={i === doneThrough ? "step" : undefined}
          >
            <span
              className={cn(
                "text-[10px] font-medium uppercase tracking-wide sm:text-center",
                done
                  ? "text-stone-900"
                  : i === doneThrough + 1
                    ? "text-stone-700"
                    : "text-stone-400",
              )}
            >
              {label}
            </span>
            <span
              className={cn(
                "mt-1 h-1.5 w-full max-w-[4rem] rounded-full",
                done ? "bg-stone-900" : "bg-stone-200",
              )}
            />
            <span className="mt-1 text-[10px] text-stone-500">
              {done ? "Done" : "Pending"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
