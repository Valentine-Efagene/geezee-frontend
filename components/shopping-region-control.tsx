"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  SHOPPING_REGIONS,
  type ShoppingRegionId,
} from "@/lib/shopping-region";
import { useShoppingRegion } from "@/components/shopping-region-provider";
import { useStorefrontChrome } from "@/components/storefront-chrome-context";
import { cn } from "@/lib/cn";

function currencyGlyph(code: string): string {
  switch (code) {
    case "NGN":
      return "₦";
    case "GBP":
      return "£";
    case "USD":
      return "$";
    case "EUR":
      return "€";
    case "CAD":
      return "CA$";
    case "AED":
      return "AED";
    case "ZAR":
      return "R";
    case "AUD":
      return "A$";
    default:
      return code;
  }
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="10"
      height="10"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
    >
      <path
        d="m3 4.5 3 3 3-3"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ShoppingRegionControl({ className }: { className?: string }) {
  const { overlay } = useStorefrontChrome();
  const { region, currency, setRegionId } = useShoppingRegion();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  function onSelect(id: ShoppingRegionId) {
    setRegionId(id);
    setOpen(false);
  }

  const triggerLabel = `${currencyGlyph(currency)} ${currency} · ${region.label}`;

  return (
    <div ref={rootRef} className={cn("relative min-w-0", className)}>
      <button
        type="button"
        className={cn(
          "inline-flex max-w-full items-center gap-1 truncate text-left text-xs transition-colors duration-300 sm:text-sm",
          overlay
            ? "text-white/85 hover:text-white"
            : "text-stone-600 hover:text-stone-900",
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="truncate">{triggerLabel}</span>
        <ChevronDown
          className={cn(
            "shrink-0",
            overlay ? "text-white/60" : "text-stone-400",
          )}
        />
      </button>
      {open ? (
        <div
          id={panelId}
          role="listbox"
          aria-label="Country and display currency"
          className="absolute left-0 top-full z-50 mt-2 w-64 border border-stone-200 bg-white py-1 shadow-lg sm:left-auto sm:right-0"
        >
          <p className="border-b border-stone-100 px-3 py-2 text-xs leading-relaxed text-stone-500">
            Prices for browsing. Checkout in ₦.
          </p>
          {SHOPPING_REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              role="option"
              aria-selected={r.id === region.id}
              className={cn(
                "flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-stone-50",
                r.id === region.id && "bg-stone-50 font-medium text-stone-900",
              )}
              onClick={() => onSelect(r.id)}
            >
              <span>{r.label}</span>
              <span className="text-stone-500">{r.currency}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}