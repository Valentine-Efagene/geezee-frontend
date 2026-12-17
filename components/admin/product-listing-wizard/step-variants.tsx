"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/cn";
import { plainLinkClassName } from "@/lib/plain-link";
import { DENSITY_OPTIONS, LENGTH_CHIPS } from "./constants";
import { sanitizeNairaInput } from "./shared";

export type VariantRow = {
  key: string;
  /** Set once the variant is saved, so edits update it instead of replacing it. */
  id?: string;
  sku: string;
  label: string;
  length: string;
  density: string;
  priceNaira: string;
  stock: string;
  isDefault: boolean;
};

type Props = {
  rows: VariantRow[];
  selectedLengths: string[];
  density: string;
  bulkPrice: string;
  bulkStock: string;
  skuErrors: Record<string, string>;
  onSelectedLengths: (next: string[]) => void;
  onDensity: (v: string) => void;
  onBulkPrice: (v: string) => void;
  onBulkStock: (v: string) => void;
  onCreateRows: () => void;
  onApplyBulk: () => void;
  onRowChange: (key: string, patch: Partial<VariantRow>) => void;
  onRemoveRow: (key: string) => void;
  onAddRow: () => void;
  onSetDefault: (key: string) => void;
  /** False when rows need no price or stock: not published, and none priced yet. */
  showPricing?: boolean;
};

export function StepVariants({
  rows,
  selectedLengths,
  density,
  bulkPrice,
  bulkStock,
  skuErrors,
  onSelectedLengths,
  onDensity,
  onBulkPrice,
  onBulkStock,
  onCreateRows,
  onApplyBulk,
  onRowChange,
  onRemoveRow,
  onAddRow,
  onSetDefault,
  showPricing = true,
}: Props) {
  function toggleLength(length: string) {
    onSelectedLengths(
      selectedLengths.includes(length)
        ? selectedLengths.filter((l) => l !== length)
        : [...selectedLengths, length],
    );
  }

  const totalStock = rows.reduce(
    (sum, r) => sum + (Number.parseInt(r.stock, 10) || 0),
    0,
  );
  const prices = rows
    .map((r) => Number.parseFloat(r.priceNaira))
    .filter((n) => Number.isFinite(n) && n > 0);
  const minPrice = prices.length ? Math.min(...prices) : null;

  return (
    <section className="space-y-8">
      <header>
        <h2 className="font-serif text-xl text-stone-900">
          {showPricing ? "Variants and pricing" : "Lengths (optional)"}
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          {showPricing
            ? "Prices are saved in kobo. You type naira."
            : "Add length rows if you want — no prices until you publish."}
        </p>
      </header>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Add lengths
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {LENGTH_CHIPS.map((len) => (
              <button
                key={len}
                type="button"
                className={cn(
                  "rounded-full border px-3 py-1 text-sm",
                  selectedLengths.includes(len)
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-white text-stone-700",
                )}
                onClick={() => toggleLength(len)}
              >
                {len}
              </button>
            ))}
          </div>
        </div>
        <label className="text-sm">
          <span className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Density
          </span>
          <Select value={density} onValueChange={onDensity}>
            <SelectTrigger className="mt-2 w-full min-w-[8rem]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DENSITY_OPTIONS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <Button type="button" variant="secondary" onClick={onCreateRows}>
          Create rows
        </Button>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-none border border-dashed border-stone-300 bg-stone-50 px-4 py-8 text-center text-sm text-stone-600">
          Pick lengths and click <strong className="font-medium">Create rows</strong>
          {showPricing ? " to add variants and set prices." : " to add length rows."}
        </p>
      ) : null}

      {rows.length > 0 && showPricing ? (
      <div className="flex flex-wrap items-end gap-3 rounded-none border border-stone-200 bg-stone-50 p-4">
        <span className="w-full text-xs font-medium uppercase tracking-wider text-stone-500">
          Set for all rows
        </span>
        <label className="text-sm">
          <span className="text-stone-600">Price (₦)</span>
          <Input
            className="mt-1 w-32"
            inputMode="decimal"
            min={0}
            value={bulkPrice}
            onChange={(e) =>
              onBulkPrice(sanitizeNairaInput(e.target.value))
            }
          />
        </label>
        <label className="text-sm">
          <span className="text-stone-600">Stock</span>
          <Input
            className="mt-1 w-24"
            inputMode="numeric"
            value={bulkStock}
            onChange={(e) => onBulkStock(e.target.value)}
          />
        </label>
        <Button type="button" variant="secondary" onClick={onApplyBulk}>
          Apply to all rows
        </Button>
      </div>
      ) : null}

      {rows.length > 0 ? (
      <div className="max-w-full overflow-x-auto rounded-none border border-stone-200">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-3 py-2 font-medium">SKU</th>
              <th className="px-3 py-2 font-medium">Label</th>
              <th className="px-3 py-2 font-medium">Length</th>
              <th className="px-3 py-2 font-medium">Density</th>
              {showPricing ? (
                <>
                  <th className="px-3 py-2 font-medium">Price</th>
                  <th className="px-3 py-2 font-medium">Stock</th>
                </>
              ) : null}
              <th className="px-3 py-2 font-medium">Default</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const stock = Number.parseInt(row.stock, 10) || 0;
              return (
                <tr key={row.key} className="border-b border-stone-100">
                  <td className="px-3 py-2 align-top">
                    <Input
                      className={cn(
                        "font-mono text-xs",
                        skuErrors[row.key] && "border-red-500",
                      )}
                      value={row.sku}
                      onChange={(e) =>
                        onRowChange(row.key, { sku: e.target.value })
                      }
                    />
                    {skuErrors[row.key] ? (
                      <p className="mt-1 max-w-[140px] text-xs text-red-600">
                        {skuErrors[row.key]}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-2 align-top">
                    <Input
                      className="text-xs"
                      value={row.label}
                      onChange={(e) =>
                        onRowChange(row.key, { label: e.target.value })
                      }
                    />
                  </td>
                  <td className="px-3 py-2 align-top text-stone-600">
                    {row.length || "—"}
                  </td>
                  <td className="px-3 py-2 align-top text-stone-600">
                    {row.density || "—"}
                  </td>
                  {showPricing ? (
                    <>
                      <td className="px-3 py-2 align-top">
                        <Input
                          className="w-24 text-xs"
                          inputMode="decimal"
                          min={0}
                          value={row.priceNaira}
                          onChange={(e) =>
                            onRowChange(row.key, {
                              priceNaira: sanitizeNairaInput(e.target.value),
                            })
                          }
                        />
                      </td>
                      <td className="px-3 py-2 align-top">
                        <Input
                          className={cn(
                            "w-16 text-xs",
                            stock === 0 && "border-amber-400",
                          )}
                          inputMode="numeric"
                          value={row.stock}
                          onChange={(e) =>
                            onRowChange(row.key, { stock: e.target.value })
                          }
                        />
                        {stock === 0 ? (
                          <p className="mt-1 text-xs text-amber-800">Sold out</p>
                        ) : null}
                      </td>
                    </>
                  ) : null}
                  <td className="px-3 py-2 align-top">
                    <input
                      type="radio"
                      name="defaultVariant"
                      checked={row.isDefault}
                      onChange={() => onSetDefault(row.key)}
                    />
                  </td>
                  <td className="px-3 py-2 align-top">
                    <button
                      type="button"
                      className="text-stone-400 hover:text-stone-800"
                      aria-label="Remove row"
                      onClick={() => onRemoveRow(row.key)}
                    >
                      ×
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      ) : null}

      {rows.length > 0 ? (
      <button
        type="button"
        className={plainLinkClassName({
          tone: "default",
          size: "sm",
          className: "font-medium",
        })}
        onClick={onAddRow}
      >
        + Add a variant
      </button>
      ) : null}

      <p className="text-sm text-stone-600">
        {rows.length} variant{rows.length === 1 ? "" : "s"}
        {minPrice != null ? ` · from ₦${minPrice.toLocaleString("en-NG")}` : ""}
        {rows.length ? ` · ${totalStock} in stock` : ""}
      </p>
    </section>
  );
}