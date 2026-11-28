"use client";

import { formatNgn } from "@/lib/format";
import { formatLaceLabel, formatTextureLabel } from "@/lib/admin-catalog";
import type { BasicsFormState } from "./step-basics";
import type { VariantRow } from "./step-variants";

type Props = {
  basics: BasicsFormState;
  mediaCount: number;
  variants: VariantRow[];
  isPublished: boolean;
  onIsPublished: (v: boolean) => void;
  onEditStep: (step: number) => void;
};

export function StepReview({
  basics,
  mediaCount,
  variants,
  isPublished,
  onIsPublished,
  onEditStep,
}: Props) {
  const minPriceKobo =
    variants.length > 0
      ? Math.min(
          ...variants
            .map((v) => Math.round(Number.parseFloat(v.priceNaira) * 100))
            .filter((n) => Number.isFinite(n) && n > 0),
        )
      : null;

  const outOfStock = variants.filter(
    (v) => (Number.parseInt(v.stock, 10) || 0) === 0,
  );

  const lace = formatLaceLabel(basics.laceType);

  return (
    <section className="space-y-8">
      <header>
        <h2 className="font-serif text-xl text-stone-900">Review and publish</h2>
        <p className="mt-2 text-sm text-stone-600">
          Check everything looks right, then publish or save as draft.
        </p>
      </header>

      <ul className="divide-y divide-stone-200 rounded-sm border border-stone-200 bg-white">
        <SummaryRow
          title="Basics"
          onEdit={() => onEditStep(1)}
        >
          <p className="font-medium text-stone-900">{basics.name}</p>
          <p className="text-sm text-stone-500">
            {formatTextureLabel(basics.texture)}
            {basics.colour ? ` · ${basics.colour}` : ""}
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
            {variants.length} variant{variants.length === 1 ? "" : "s"}
            {minPriceKobo ? ` · from ${formatNgn(minPriceKobo)}` : ""}
          </p>
          {outOfStock.length ? (
            <p className="mt-1 text-sm text-amber-800">
              {outOfStock.map((v) => v.label).join(", ")} out of stock
            </p>
          ) : null}
        </SummaryRow>
      </ul>

      <label className="flex items-center justify-between gap-4 rounded-sm border border-stone-200 bg-white px-4 py-3 text-sm">
        <span className="font-medium text-stone-800">Published on shop</span>
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-stone-300"
          checked={isPublished}
          onChange={(e) => onIsPublished(e.target.checked)}
        />
      </label>

      <label className="flex items-center justify-between gap-4 rounded-sm border border-stone-200 bg-white px-4 py-3 text-sm">
        <span className="text-stone-700">Mark as new season</span>
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-stone-300"
          checked={basics.isNewSeason}
          readOnly
          disabled
        />
      </label>
      <p className="text-xs text-stone-500">
        Change new season on step 1 (Basics).
      </p>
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
        className="shrink-0 text-sm text-stone-600 underline underline-offset-2 hover:text-stone-900"
        onClick={onEdit}
      >
        Edit
      </button>
    </li>
  );
}