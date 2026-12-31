"use client";

import { Heart } from "lucide-react";
import { Icon } from "@/components/icons/icon";
import { useWishlist } from "@/components/wishlist-provider";
import { cn } from "@/lib/cn";

/** A heart that saves a piece for later. */
export function WishlistButton({
  productId,
  productName,
  showLabel = false,
  className,
}: {
  productId: string;
  productName: string;
  showLabel?: boolean;
  className?: string;
}) {
  const { has, toggle } = useWishlist();
  const saved = has(productId);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${productName} to wishlist`}
      onClick={() => toggle(productId)}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-sm font-medium text-stone-800 transition-colors hover:text-stone-950",
        className,
      )}
    >
      <Icon icon={Heart} className={cn("size-5", saved && "fill-current")} />
      {showLabel ? (saved ? "Saved" : "Save") : null}
    </button>
  );
}
