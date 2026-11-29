"use client";

import { type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useStorefrontChrome } from "@/components/storefront-chrome-context";

/** Fixed promo + nav; homepage starts transparent over hero, then solidifies on scroll. */
export function StickyStorefrontChrome({ children }: { children: ReactNode }) {
  const { overlay, scrolled } = useStorefrontChrome();

  return (
    <div
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 ease-out",
        overlay
          ? "bg-transparent shadow-none"
          : "bg-white/95 shadow-sm shadow-stone-900/10 backdrop-blur-md",
        !overlay && scrolled && "shadow-md shadow-stone-900/10",
      )}
    >
      {children}
    </div>
  );
}