"use client";

import { Plus } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons/icon";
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
        className="flex min-h-11 w-full items-center justify-between py-4 text-left text-sm font-medium text-stone-900"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        {title}
        <Icon
          icon={Plus}
          className={cn(
            "size-4 text-stone-500 transition-transform motion-reduce:transition-none",
            open && "rotate-45",
          )}
        />
      </button>
      {open ? (
        <div id={panelId} className="pb-4 text-sm leading-relaxed text-stone-600">
          {children}
        </div>
      ) : null}
    </div>
  );
}