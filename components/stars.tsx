import { Star } from "lucide-react";
import { Icon } from "@/components/icons/icon";
import { cn } from "@/lib/cn";

/** A rating out of five, rounded to whole stars. */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label={`${rating} out of 5 stars`}
      className={cn("inline-flex gap-0.5 text-stone-900", className)}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon
          key={n}
          icon={Star}
          className={cn("size-4", n <= Math.round(rating) ? "fill-current" : "text-stone-300")}
        />
      ))}
    </span>
  );
}
