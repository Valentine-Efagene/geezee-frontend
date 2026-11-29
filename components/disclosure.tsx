"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Disclosure({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <div className="border-t border-stone-200">
      <button
        type="button"
        className="flex w-full items-center justify-between py-4 text-left text-sm font-medium text-stone-900"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        {title}
        <span
          className={cn(
            "text-stone-500 transition-transform",
            open && "rotate-45",
          )}
          aria-hidden
        >
          +
        </span>
      </button>
      {open ? (
        <div id={panelId} className="pb-4 text-sm leading-relaxed text-stone-600">
          {children}
        </div>
      ) : null}
    </div>
  );
}