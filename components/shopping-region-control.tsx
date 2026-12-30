"use client";

import { ChevronDown as ChevronDownIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/icons/icon";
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
  return <Icon icon={ChevronDownIcon} className={cn("size-2.5", className)} />;
}

export function ShoppingRegionControl({ className }: { className?: string }) {
  const { overlay } = useStorefrontChrome();
  const { region, currency, setRegionId } = useShoppingRegion();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    // Pointer events, because a tap on plain page content sends no mouse events on iPhones.
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function onSelect(id: ShoppingRegionId) {
    setRegionId(id);
    setOpen(false);
    buttonRef.current?.focus();
  }

  return (
    <div ref={rootRef} className={cn("relative min-w-0", className)}>
      <button
        ref={buttonRef}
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
        <span className="truncate">
          {currencyGlyph(currency)} {currency}
          <span className="sr-only sm:not-sr-only"> · {region.label}</span>
        </span>
        <ChevronDown
          className={cn(
            "shrink-0",
            overlay ? "text-white/60" : "text-stone-500",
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