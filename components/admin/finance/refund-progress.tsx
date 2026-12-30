import type { RefundProgress as Progress } from "@/lib/admin-finance";
import { cn } from "@/lib/cn";

const LABELS: Record<Progress, string> = {
  pending: "Waiting for Paystack",
  processing: "Paystack is sending it",
  processed: "Refunded",
  failed: "Failed",
  needs_attention: "Needs attention in Paystack",
};

export function RefundProgress({ status }: { status: Progress }) {
  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium",
        status === "processed"
          ? "bg-emerald-50 text-emerald-800"
          : status === "failed" || status === "needs_attention"
            ? "bg-red-50 text-red-800"
            : "bg-amber-50 text-amber-900",
      )}
    >
      {LABELS[status]}
    </span>
  );
}
