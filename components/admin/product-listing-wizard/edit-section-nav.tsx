"use client";

import { cn } from "@/lib/cn";
import { EDIT_SECTIONS } from "./shared";

type Props = {
  activeId: string;
  hasWaitlist: boolean;
  onNavigate: (id: string) => void;
};

export function EditSectionNav({ activeId, hasWaitlist, onNavigate }: Props) {
  return (
    <nav
      className="sticky top-0 z-10 flex max-w-full gap-1 overflow-x-auto border-b border-stone-200 bg-white px-3 py-0 sm:px-4 [scrollbar-width:thin]"
      aria-label="Product sections"
    >
      {EDIT_SECTIONS.filter((s) => hasWaitlist || s.id !== "waitlist").map((section) => {
        const active = activeId === section.id;
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => onNavigate(section.id)}
            className={cn(
              "shrink-0 border-b-2 px-3 py-3 text-sm font-medium transition-colors",
              active
                ? "border-stone-900 text-stone-900"
                : "border-transparent text-stone-500 hover:text-stone-800",
            )}
            aria-current={active ? "true" : undefined}
          >
            {section.label}
          </button>
        );
      })}
    </nav>
  );
}