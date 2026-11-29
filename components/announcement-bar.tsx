"use client";

import { useStorefrontChrome } from "@/components/storefront-chrome-context";
import { cn } from "@/lib/cn";

const DEFAULT = "Delivery across Nigeria";

export function AnnouncementBar() {
  const { overlay } = useStorefrontChrome();
  const message =
    process.env.NEXT_PUBLIC_STORE_ANNOUNCEMENT?.trim() || DEFAULT;

  return (
    <div
      className={cn(
        "text-center text-[11px] tracking-wide transition-colors duration-300 sm:text-xs",
        overlay
          ? "bg-black/30 text-white/90"
          : "bg-stone-900 text-stone-100",
      )}
    >
      <p className="mx-auto max-w-6xl px-4 py-2">{message}</p>
    </div>
  );
}