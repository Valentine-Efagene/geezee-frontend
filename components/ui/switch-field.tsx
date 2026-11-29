"use client";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/cn";
import { useId } from "react";

type Props = {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
};

/** Label row + switch (mockup-style publishing rows). */
export function SwitchField({
  label,
  description,
  checked,
  onCheckedChange,
  disabled,
  className,
}: Props) {
  const id = useId();
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-none border border-stone-200 px-4 py-3 text-sm",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="font-medium text-stone-800">
          {label}
        </label>
        {description ? (
          <p className="mt-0.5 text-stone-500">{description}</p>
        ) : null}
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-label={label}
      />
    </div>
  );
}