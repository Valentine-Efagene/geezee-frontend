"use client";

import { SwitchField } from "@/components/ui/switch-field";
import { plainLinkClassName } from "@/lib/plain-link";

type Props = {
  isPublished: boolean;
  isNewSeason: boolean;
  onIsPublished: (v: boolean) => void;
  onIsNewSeason: (v: boolean) => void;
  onDelete: () => void;
  deleting: boolean;
};

export function StepPublishing({
  isPublished,
  isNewSeason,
  onIsPublished,
  onIsNewSeason,
  onDelete,
  deleting,
}: Props) {
  return (
    <section className="space-y-8">
      <header>
        <h2 className="font-serif text-xl text-stone-900">Publishing</h2>
      </header>

      <SwitchField
        label="Published on shop"
        checked={isPublished}
        onCheckedChange={onIsPublished}
        className="bg-stone-50"
      />

      <SwitchField
        label="Mark as new season"
        checked={isNewSeason}
        onCheckedChange={onIsNewSeason}
      />

      <section className="border-t border-red-200 pt-8">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-red-700">
          Danger zone
        </h3>
        <p className="mt-2 text-sm text-stone-600">
          Deleting a product removes it from the catalog permanently.
        </p>
        <button
          type="button"
          className={plainLinkClassName({
            tone: "danger",
            size: "sm",
            className: "mt-4 disabled:opacity-50",
          })}
          onClick={onDelete}
          disabled={deleting}
        >
          Delete permanently
        </button>
      </section>
    </section>
  );
}