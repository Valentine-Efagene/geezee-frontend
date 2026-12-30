"use client";

import { Minus, Plus } from "lucide-react";
import { useCallback, useId, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { controlClassName } from "@/components/ui/field-styles";

function clamp(value: number, min: number, max?: number) {
  let next = value;
  if (next < min) next = min;
  if (max !== undefined && next > max) next = max;
  return next;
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
      ? { btn: "h-11 w-11 sm:h-8 sm:w-8", input: "w-9 py-1 text-base md:text-sm", group: "h-11 sm:h-8" }
      : { btn: "h-11 w-11 sm:h-9 sm:w-9", input: "w-11 py-1.5 text-base md:text-sm", group: "h-11 sm:h-9" };

  const plainSizes =
    size === "sm"
      ? { btn: "h-11 min-w-[44px] text-sm sm:h-8 sm:min-w-8", input: "w-7 text-base md:text-sm", gap: "gap-[8px] sm:gap-5" }
      : { btn: "h-11 min-w-[44px] text-base sm:h-9 sm:min-w-9", input: "w-8 text-base", gap: "gap-6" };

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
        <Icon icon={Minus} className="size-3.5" />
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
        <Icon icon={Plus} className="size-3.5" />
      </button>
    </div>
  );
}