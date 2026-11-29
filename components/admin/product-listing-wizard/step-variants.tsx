"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { DENSITY_OPTIONS, LENGTH_CHIPS } from "./constants";

export type VariantRow = {
  key: string;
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
          Variants and pricing
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          Prices are saved in kobo. You type naira.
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
          <select
            className="mt-2 block rounded-sm border border-stone-200 bg-white px-3 py-2 text-sm"
            value={density}
            onChange={(e) => onDensity(e.target.value)}
          >
            {DENSITY_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="rounded-sm border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
          onClick={onCreateRows}
        >
          Create rows
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-sm border border-stone-200 bg-stone-50 p-4">
        <span className="w-full text-xs font-medium uppercase tracking-wider text-stone-500">
          Set for all rows
        </span>
        <label className="text-sm">
          <span className="text-stone-600">Price (₦)</span>
          <Input
            className="mt-1 w-32"
            inputMode="decimal"
            value={bulkPrice}
            onChange={(e) => onBulkPrice(e.target.value)}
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
        <button
          type="button"
          className="rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800"
          onClick={onApplyBulk}
        >
          Apply to all rows
        </button>
      </div>

      <div className="max-w-full overflow-x-auto rounded-sm border border-stone-200">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-3 py-2 font-medium">SKU</th>
              <th className="px-3 py-2 font-medium">Label</th>
              <th className="px-3 py-2 font-medium">Length</th>
              <th className="px-3 py-2 font-medium">Density</th>
              <th className="px-3 py-2 font-medium">Price</th>
              <th className="px-3 py-2 font-medium">Stock</th>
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
                  <td className="px-3 py-2 align-top">
                    <Input
                      className="w-24 text-xs"
                      inputMode="decimal"
                      value={row.priceNaira}
                      onChange={(e) =>
                        onRowChange(row.key, { priceNaira: e.target.value })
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
                      <p className="mt-1 text-xs text-amber-800">
                        Sold out
                      </p>
                    ) : null}
                  </td>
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

      <button
        type="button"
        className="text-sm font-medium text-stone-700 underline underline-offset-2"
        onClick={onAddRow}
      >
        + Add a variant
      </button>

      <p className="text-sm text-stone-600">
        {rows.length} variant{rows.length === 1 ? "" : "s"}
        {minPrice != null ? ` · from ₦${minPrice.toLocaleString("en-NG")}` : ""}
        {rows.length ? ` · ${totalStock} in stock` : ""}
      </p>
    </section>
  );
}