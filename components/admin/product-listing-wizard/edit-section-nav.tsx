"use client";

import { cn } from "@/lib/cn";
import { EDIT_SECTIONS } from "./shared";

type Props = {
  activeId: string;
  onNavigate: (id: string) => void;
};

export function EditSectionNav({ activeId, onNavigate }: Props) {
  return (
    <nav
      className="sticky top-0 z-10 -mx-6 flex gap-1 overflow-x-auto border-b border-stone-200 bg-white px-6 py-0 sm:-mx-8 sm:px-8"
      aria-label="Product sections"
    >
      {EDIT_SECTIONS.map((section) => {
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