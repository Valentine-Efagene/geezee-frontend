import { SuggestedBadge } from "@/components/admin/suggested-badge";
import { cn } from "@/lib/cn";

const STEPS = [
  { key: "placed", label: "Placed" },
  { key: "paid", label: "Paid" },
  { key: "preparing", label: "Preparing", suggested: true },
  { key: "shipped", label: "Shipped", suggested: true },
  { key: "delivered", label: "Delivered", suggested: true },
] as const;

export function OrderProgress({
  status,
}: {
  status: "placed" | "paid" | "cancelled";
}) {
  let activeThrough = 0;
  if (status === "placed") activeThrough = 0;
  else if (status === "paid") activeThrough = 1;
  else activeThrough = 0;

  return (
    <ol className="flex flex-wrap gap-x-2 gap-y-3 sm:gap-x-0">
      {STEPS.map((step, i) => {
        const done = activeThrough >= 0 && i <= activeThrough;
        const current = activeThrough >= 0 && i === activeThrough + 1;
        return (
          <li
            key={step.key}
            className={cn(
              "flex min-w-[4.5rem] flex-1 flex-col items-start sm:items-center",
              i < STEPS.length - 1 && "sm:border-r sm:border-stone-200",
            )}
          >
            <span
              className={cn(
                "text-[10px] font-medium uppercase tracking-wide",
                done
                  ? "text-stone-900"
                  : current
                    ? "text-stone-700"
                    : "text-stone-400",
              )}
            >
              {step.label}
              {"suggested" in step && step.suggested ? (
                <SuggestedBadge className="ml-0 mt-1 hidden sm:inline-flex" />
              ) : null}
            </span>
            <span
              className={cn(
                "mt-1 h-1.5 w-full max-w-[4rem] rounded-full",
                done ? "bg-stone-900" : "bg-stone-200",
              )}
            />
            <span className="mt-1 text-[10px] text-stone-500">
              {done ? "Done" : "suggested" in step && step.suggested ? "Soon" : "Pending"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}