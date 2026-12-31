"use client";

import { X } from "lucide-react";
import { Icon } from "@/components/icons/icon";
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
import { COLOUR_CHIPS, DENSITY_OPTIONS, LENGTH_CHIPS } from "./constants";
import { sanitizeNairaInput } from "./shared";

export type VariantRow = {
  key: string;
  /** Set once the variant is saved, so edits update it instead of replacing it. */
  id?: string;
  sku: string;
  label: string;
  length: string;
  density: string;
  /** Empty means the product's main colour, so renaming that carries over. */
  colour: string;
  priceNaira: string;
  stock: string;
  /** Stock when the row was loaded, so a save never undoes sales made since. */
  loadedStock?: number;
  isDefault: boolean;
};

type Props = {
  rows: VariantRow[];
  selectedLengths: string[];
  density: string;
  mainColour: string;
  /** For the rows about to be created. Empty means the main colour. */
  colour: string;
  onColour: (v: string) => void;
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
  mainColour,
  colour,
  onColour,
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
            ? "Prices are in naira."
            : "Add length rows if you want. Prices come when you publish."}{" "}
          For another colour, type it below and create its rows, then choose
          which photos show it in Photos.
        </p>
        <datalist id="variant-colours">
          {COLOUR_CHIPS.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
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
        <label className="text-sm">
          <span className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Colour
          </span>
          <Input
            className="mt-2 w-44"
            list="variant-colours"
            maxLength={120}
            value={colour}
            placeholder={mainColour || "Main colour"}
            onChange={(e) => onColour(e.target.value)}
          />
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
      <div className="relative max-w-full overflow-x-auto rounded-none border border-stone-200" role="region" aria-label="Variants" tabIndex={0}>
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-3 py-2 font-medium">SKU</th>
              <th className="px-3 py-2 font-medium">Label</th>
              <th className="px-3 py-2 font-medium">Colour</th>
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
                        "font-mono md:text-xs",
                        skuErrors[row.key] && "border-red-500",
                      )}
                      value={row.sku}
                      aria-label={`SKU for ${row.label || "new variant"}`}
                      onChange={(e) =>
                        onRowChange(row.key, { sku: e.target.value })
                      }
                    />
                    {skuErrors[row.key] ? (
                      <p className="mt-1 max-w-[140px] text-xs text-red-700">
                        {skuErrors[row.key]}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-2 align-top">
                    <Input
                      className="md:text-xs"
                      value={row.label}
                      aria-label="Label shoppers see"
                      onChange={(e) =>
                        onRowChange(row.key, { label: e.target.value })
                      }
                    />
                  </td>
                  <td className="px-3 py-2 align-top">
                    <Input
                      className="min-w-28 md:text-xs"
                      list="variant-colours"
                      maxLength={120}
                      value={row.colour}
                      placeholder={mainColour}
                      aria-label={`Colour for ${row.label || "new variant"}`}
                      onChange={(e) =>
                        onRowChange(row.key, { colour: e.target.value })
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
                          className="w-24 md:text-xs"
                          inputMode="decimal"
                          min={0}
                          value={row.priceNaira}
                          aria-label={`Price for ${row.label || "new variant"}`}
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
                            "w-16 md:text-xs",
                            stock === 0 && "border-amber-400",
                          )}
                          inputMode="numeric"
                          value={row.stock}
                          aria-label={`Stock for ${row.label || "new variant"}`}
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
                      aria-label={`Show ${row.label || "new variant"} first`}
                      checked={row.isDefault}
                      onChange={() => onSetDefault(row.key)}
                    />
                  </td>
                  <td className="px-3 py-2 align-top">
                    <button
                      type="button"
                      className="inline-flex size-11 items-center justify-center text-stone-500 hover:text-stone-800 sm:size-8"
                      aria-label={`Remove ${row.label || "new variant"}`}
                      onClick={() => onRemoveRow(row.key)}
                    >
                      <Icon icon={X} className="size-4" />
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