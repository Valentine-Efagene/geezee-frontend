import { cn } from "@/lib/cn";
import { formatLagosShort } from "@/lib/lagos-time";
import { orderSteps } from "@/lib/order-steps";

export function OrderProgress({
  order,
}: {
  order: Parameters<typeof orderSteps>[0];
}) {
  const steps = orderSteps(order);
  const here = steps.findLastIndex((step) => step.state !== "pending");

  return (
    <ol className="flex flex-wrap gap-x-2 gap-y-3 sm:gap-x-0">
      {steps.map(({ label, state, at }, i) => (
        <li
          key={label}
          className={cn(
            "flex min-w-[4.5rem] flex-1 flex-col items-start sm:items-center",
            i < steps.length - 1 && "sm:border-r sm:border-stone-200",
          )}
          aria-current={i === here ? "step" : undefined}
        >
          <span
            className={cn(
              "text-[10px] font-medium uppercase tracking-wide sm:text-center",
              state !== "pending"
                ? "text-stone-900"
                : i === here + 1
                  ? "text-stone-700"
                  : "text-stone-500",
            )}
          >
            {label}
          </span>
          <span
            className={cn(
              "mt-1 h-1.5 w-full max-w-[4rem] rounded-full",
              state === "done"
                ? "bg-stone-900"
                : state === "current"
                  ? "bg-stone-500"
                  : "bg-stone-200",
            )}
          />
          <span className="mt-1 text-[10px] text-stone-500 sm:px-1 sm:text-center">
            {state === "current" ? (
              <span className="block font-medium text-stone-900">In progress</span>
            ) : null}
            {at ? (
              <time dateTime={at}>{formatLagosShort(at)}</time>
            ) : state === "done" ? (
              "Done"
            ) : state === "pending" ? (
              "Pending"
            ) : null}
          </span>
        </li>
      ))}
    </ol>
  );
}
