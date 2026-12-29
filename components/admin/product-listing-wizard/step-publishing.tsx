"use client";

import { SwitchField } from "@/components/ui/switch-field";
import { ProductStatusField } from "@/components/admin/product-status-field";
import { plainLinkClassName } from "@/lib/plain-link";
import type { ProductStatus } from "@/lib/product-status";

type Props = {
  status: ProductStatus;
  isNewSeason: boolean;
  onStatus: (v: ProductStatus) => void;
  onIsNewSeason: (v: boolean) => void;
  onDelete: () => void;
  deleting: boolean;
  statusBusy?: boolean;
};

export function StepPublishing({
  status,
  isNewSeason,
  onStatus,
  onIsNewSeason,
  onDelete,
  deleting,
  statusBusy,
}: Props) {
  return (
    <section className="space-y-8">
      <header>
        <h2 className="font-serif text-xl text-stone-900">Publishing</h2>
        <p className="mt-2 text-sm text-stone-600">
          Shoppers cannot see a draft. Coming soon appears on the shop with a waitlist.
          Published is buyable.
        </p>
      </header>

      <ProductStatusField
        value={status}
        onChange={onStatus}
        disabled={statusBusy || deleting}
      />

      <SwitchField
        label="Mark as new season"
        checked={isNewSeason}
        onCheckedChange={onIsNewSeason}
        className="bg-stone-50"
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