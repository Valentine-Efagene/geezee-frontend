"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PRODUCT_STATUS_OPTIONS,
  type ProductStatus,
} from "@/lib/product-status";

type Props = {
  value: ProductStatus;
  onChange: (value: ProductStatus) => void;
  disabled?: boolean;
  id?: string;
};

export function ProductStatusField({
  value,
  onChange,
  disabled,
  id = "product-status",
}: Props) {
  const selected = PRODUCT_STATUS_OPTIONS.find((o) => o.value === value);

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-stone-800">
        Status
      </label>
      <Select
        value={value}
        onValueChange={(v) => onChange(v as ProductStatus)}
        disabled={disabled}
      >
        <SelectTrigger id={id} className="w-full max-w-md" aria-label="Product status">
          <SelectValue placeholder="Choose status" />
        </SelectTrigger>
        <SelectContent>
          {PRODUCT_STATUS_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {selected ? (
        <p className="text-xs text-stone-500">{selected.description}</p>
      ) : null}
    </div>
  );
}