"use client";

import { useId, useMemo, useState } from "react";
import { authControlClassName } from "@/components/ui/field-styles";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { cn } from "@/lib/cn";

export type ComboboxOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type ComboboxProps = {
  options: ComboboxOption[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  emptyLabel?: string;
  className?: string;
  id?: string;
};

export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  disabled,
  emptyLabel = "No matches",
  className,
  id,
}: ComboboxProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = options.find((o) => o.value === value);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  function pick(next: string) {
    onValueChange(next);
    setOpen(false);
    setQuery("");
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          className={cn(
            authControlClassName,
            "flex h-[42px] w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm",
            !selected && "text-stone-400",
            className,
          )}
          onClick={() => !disabled && setOpen((o) => !o)}
        >
          <span className="truncate">{selected?.label ?? placeholder}</span>
          <Chevron className="size-4 shrink-0 text-stone-400" />
        </button>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] min-w-[12rem] p-0"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="border-b border-stone-200 p-2">
          <Input
            edges="sharp"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            autoFocus
            aria-label={searchPlaceholder}
          />
        </div>
        <ul
          id={listId}
          role="listbox"
          className="max-h-60 overflow-y-auto p-1"
        >
          {filtered.length === 0 ? (
            <li className="px-2 py-3 text-sm text-stone-500">{emptyLabel}</li>
          ) : (
            filtered.map((o) => (
              <li key={o.value} role="option" aria-selected={value === o.value}>
                <button
                  type="button"
                  disabled={o.disabled}
                  className={cn(
                    "flex w-full rounded-none px-2 py-2 text-left text-sm text-stone-800",
                    "hover:bg-stone-100 focus-visible:bg-stone-100 focus-visible:outline-none",
                    value === o.value && "bg-stone-100 font-medium",
                    o.disabled && "opacity-50",
                  )}
                  onClick={() => pick(o.value)}
                >
                  {o.label}
                </button>
              </li>
            ))
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function Chevron({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
    >
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.25"
        d="m3 4.5 3 3 3-3"
      />
    </svg>
  );
}