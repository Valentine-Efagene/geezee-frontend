"use client";

import { useCallback, useId, useState } from "react";
import { controlClassName } from "@/components/ui/field-styles";

function clamp(value: number, min: number, max?: number) {
  let next = value;
  if (next < min) next = min;
  if (max !== undefined && next > max) next = max;
  return next;
}

function MinusIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
    >
      <path
        d="M2.5 6h7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
    >
      <path
        d="M6 2.5v7M2.5 6h7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

type NumberFieldProps = {
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  size?: "sm" | "default";
  /** Boxed control (default) or borderless typographic stepper for cart rows. */
  variant?: "boxed" | "plain";
  id?: string;
  "aria-label"?: string;
  className?: string;
};

export function NumberField({
  value,
  onValueChange,
  min = 1,
  max,
  step = 1,
  size = "default",
  variant = "boxed",
  id: idProp,
  "aria-label": ariaLabel = "Quantity",
  className,
}: NumberFieldProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const [draft, setDraft] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);

  const displayValue = focused && draft !== null ? draft : String(value);

  const commit = useCallback(
    (raw: string) => {
      const parsed = Number.parseInt(raw, 10);
      if (Number.isNaN(parsed)) {
        onValueChange(min);
        return;
      }
      onValueChange(clamp(parsed, min, max));
    },
    [max, min, onValueChange],
  );

  const atMin = value <= min;
  const atMax = max !== undefined && value >= max;

  const sizes =
    size === "sm"
      ? { btn: "h-7 w-7", input: "w-9 py-1 text-base md:text-sm", group: "h-7" }
      : { btn: "h-8 w-8", input: "w-11 py-1.5 text-base md:text-sm", group: "h-8" };

  const plainSizes =
    size === "sm"
      ? { btn: "h-7 min-w-7 text-sm", input: "w-7 text-base md:text-sm", gap: "gap-2 sm:gap-5" }
      : { btn: "h-8 min-w-8 text-base", input: "w-8 text-base", gap: "gap-6" };

  const groupClass =
    variant === "plain"
      ? [
          `inline-flex items-center ${plainSizes.gap}`,
          className,
        ]
          .filter(Boolean)
          .join(" ")
      : [
          `inline-flex items-stretch divide-x divide-stone-200/70 ${controlClassName}`,
          sizes.group,
          className,
        ]
          .filter(Boolean)
          .join(" ");

  const btnClass =
    variant === "plain"
      ? `inline-flex shrink-0 items-center justify-center font-normal tabular-nums text-stone-500 transition-colors hover:text-stone-800 disabled:pointer-events-none disabled:text-stone-300 ${plainSizes.btn}`
      : `inline-flex shrink-0 items-center justify-center text-stone-500 transition-colors hover:text-stone-800 disabled:pointer-events-none disabled:text-stone-300 ${sizes.btn}`;

  const inputClass =
    variant === "plain"
      ? `border-0 bg-transparent text-center font-normal tabular-nums text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 ${plainSizes.input}`
      : `border-0 bg-transparent text-center font-normal tabular-nums text-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 ${sizes.input}`;

  return (
    <div className={groupClass} role="group" aria-label={ariaLabel}>
      <button
        type="button"
        className={btnClass}
        disabled={atMin}
        aria-label="Decrease quantity"
        onClick={() => onValueChange(clamp(value - step, min, max))}
      >
        {variant === "plain" ? "−" : <MinusIcon />}
      </button>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        role="spinbutton"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-label={ariaLabel}
        value={displayValue}
        className={inputClass}
        onFocus={() => {
          setFocused(true);
          setDraft(String(value));
        }}
        onBlur={(e) => {
          setFocused(false);
          setDraft(null);
          commit(e.target.value);
        }}
        onChange={(e) => {
          const next = e.target.value.replace(/\D/g, "");
          setDraft(next);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp") {
            e.preventDefault();
            onValueChange(clamp(value + step, min, max));
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            onValueChange(clamp(value - step, min, max));
          } else if (e.key === "Enter") {
            e.currentTarget.blur();
          }
        }}
      />
      <button
        type="button"
        className={btnClass}
        disabled={atMax}
        aria-label="Increase quantity"
        onClick={() => onValueChange(clamp(value + step, min, max))}
      >
        {variant === "plain" ? "+" : <PlusIcon />}
      </button>
    </div>
  );
}