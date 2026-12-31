"use client";

import { rowColours } from "@/lib/colours";
import { SwitchField } from "@/components/ui/switch-field";
import { ProductStatusField } from "@/components/admin/product-status-field";
import { formatNgn } from "@/lib/format";
import { plainLinkClassName } from "@/lib/plain-link";
import { formatLaceLabel, formatTextureLabel } from "@/lib/admin-catalog";
import type { ProductStatus } from "@/lib/product-status";
import type { BasicsFormState } from "./step-basics";
import type { VariantRow } from "./step-variants";

type Props = {
  basics: BasicsFormState;
  mediaCount: number;
  variants: VariantRow[];
  status: ProductStatus;
  onStatus: (v: ProductStatus) => void;
  onEditStep: (step: number) => void;
  onIsNewSeason?: (v: boolean) => void;
};

export function StepReview({
  basics,
  mediaCount,
  variants,
  status,
  onStatus,
  onEditStep,
  onIsNewSeason,
}: Props) {
  const pricedKobo = variants
    .map((v) => Math.round(Number.parseFloat(v.priceNaira) * 100))
    .filter((n) => Number.isFinite(n) && n > 0);
  const minPriceKobo = pricedKobo.length ? Math.min(...pricedKobo) : null;

  const outOfStock = variants.filter(
    (v) => (Number.parseInt(v.stock, 10) || 0) === 0,
  );

  const lace = formatLaceLabel(basics.laceType);

  return (
    <section className="space-y-8">
      <header>
        <h2 className="font-serif text-xl text-stone-900">Review and publish</h2>
        <p className="mt-2 text-sm text-stone-600">
          Check everything, then choose a status and finish.
        </p>
      </header>

      <ul className="divide-y divide-stone-200 rounded-none border border-stone-200 bg-white">
        <SummaryRow title="Basics" onEdit={() => onEditStep(1)}>
          <p className="font-medium text-stone-900">{basics.name}</p>
          <p className="text-sm text-stone-500">
            {formatTextureLabel(basics.texture)}
            {` · ${rowColours(basics.colour, variants).join(", ")}`}
            {lace ? ` · ${lace}` : ""}
          </p>
        </SummaryRow>
        <SummaryRow title="Photos" onEdit={() => onEditStep(2)}>
          <p className="text-sm text-stone-700">
            {mediaCount
              ? `${mediaCount} photo${mediaCount === 1 ? "" : "s"}, cover chosen`
              : "No photos yet"}
          </p>
        </SummaryRow>
        <SummaryRow title="Variants" onEdit={() => onEditStep(3)}>
          <p className="text-sm text-stone-700">
            {variants.length
              ? `${variants.length} variant${variants.length === 1 ? "" : "s"}`
              : "No variants"}
            {minPriceKobo ? ` · from ${formatNgn(minPriceKobo)}` : ""}
          </p>
          {status === "coming_soon" ? (
            <p className="mt-1 text-xs text-stone-500">
              Add prices to take pre-orders. Shoppers see them only then.
            </p>
          ) : null}
          {outOfStock.length && status === "published" ? (
            <p className="mt-1 text-sm text-amber-800">
              {outOfStock.map((v) => v.label).join(", ")} out of stock
            </p>
          ) : null}
        </SummaryRow>
      </ul>

      <ProductStatusField value={status} onChange={onStatus} />

      <SwitchField
        label="Mark as new season"
        checked={basics.isNewSeason}
        onCheckedChange={onIsNewSeason ?? (() => undefined)}
        disabled={!onIsNewSeason}
        description={
          onIsNewSeason ? undefined : "Change new season on step 1 (Basics)."
        }
      />
    </section>
  );
}

function SummaryRow({
  title,
  children,
  onEdit,
}: {
  title: string;
  children: React.ReactNode;
  onEdit: () => void;
}) {
  return (
    <li className="flex items-start justify-between gap-4 px-4 py-4">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
          {title}
        </p>
        <div className="mt-2">{children}</div>
      </div>
      <button
        type="button"
        className={plainLinkClassName({
          tone: "muted",
          size: "sm",
          className: "shrink-0",
        })}
        onClick={onEdit}
      >
        Edit
      </button>
    </li>
  );
}