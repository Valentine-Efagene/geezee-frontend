import type {
  AdminProductDetail,
  CreateProductInput,
} from "@/lib/admin-catalog";
import type { BasicsFormState } from "./step-basics";
import type { VariantRow } from "./step-variants";

export function randomKey() {
  return Math.random().toString(36).slice(2, 10);
}

export function productToBasics(p: AdminProductDetail): BasicsFormState {
  return {
    name: p.name,
    slug: p.slug,
    slugManual: true,
    description: p.description ?? "",
    texture: p.texture as BasicsFormState["texture"],
    colour: p.colour,
    laceType: p.laceType as BasicsFormState["laceType"],
    careGuide: p.careGuide ?? "",
    deliveryInfo: p.deliveryInfo ?? "",
    isNewSeason: p.isNewSeason,
  };
}

export function isPlaceholderVariant(
  v: AdminProductDetail["variants"][number],
): boolean {
  return (
    v.sku.endsWith("-draft") &&
    v.label === "Draft" &&
    v.priceKobo === 100 &&
    (v.stock ?? 0) === 0
  );
}

export function sanitizeNairaInput(raw: string): string {
  const stripped = raw.replace(/-/g, "").replace(/[^\d.]/g, "");
  const dot = stripped.indexOf(".");
  if (dot === -1) return stripped;
  const head = stripped.slice(0, dot);
  const tail = stripped.slice(dot + 1).replace(/\./g, "");
  return `${head}.${tail}`;
}

export function variantsToRows(p: AdminProductDetail): VariantRow[] {
  return p.variants.filter((v) => !isPlaceholderVariant(v)).map((v) => ({
    key: v.id,
    sku: v.sku,
    label: v.label,
    length: v.length ?? "",
    density: v.density ?? "",
    priceNaira: String(v.priceKobo / 100),
    stock: String(v.stock),
    isDefault: v.isDefault,
  }));
}

export function placeholderVariant(
  slug: string,
): CreateProductInput["variants"] {
  return [
    {
      sku: `${slug}-draft`,
      label: "Draft",
      priceKobo: 100,
      stock: 0,
      isDefault: true,
    },
  ];
}

export function rowsToVariants(
  rows: VariantRow[],
): CreateProductInput["variants"] {
  return rows.map((r) => {
    const priceKobo = Math.round(Number.parseFloat(r.priceNaira) * 100);
    if (!Number.isFinite(priceKobo) || priceKobo <= 0) {
      throw new Error(`Invalid price for ${r.label || r.sku}`);
    }
    return {
      sku: r.sku.trim(),
      label: r.label.trim() || r.sku.trim(),
      length: r.length || undefined,
      density: r.density || undefined,
      priceKobo,
      stock: Number.parseInt(r.stock, 10) || 0,
      isDefault: r.isDefault,
    };
  });
}

export function validateVariantRows(
  rows: VariantRow[],
  opts?: { requirePrice?: boolean },
): Record<string, string> {
  const requirePrice = opts?.requirePrice ?? true;
  const errors: Record<string, string> = {};
  const seen = new Map<string, string>();
  for (const row of rows) {
    if (!row.sku.trim()) {
      errors[row.key] = "SKU is required";
      continue;
    }
    const other = seen.get(row.sku.trim().toLowerCase());
    if (other) {
      errors[row.key] =
        "This SKU is already used by another variant. Each SKU must be unique.";
    } else {
      seen.set(row.sku.trim().toLowerCase(), row.key);
    }
    const price = Number.parseFloat(row.priceNaira);
    if (requirePrice) {
      if (row.priceNaira.trim() === "") {
        errors[row.key] = "Price is required";
      } else if (!Number.isFinite(price) || price < 0) {
        errors[row.key] = "Enter a valid price";
      } else if (price === 0) {
        errors[row.key] = "Price must be greater than zero";
      }
    } else if (row.priceNaira.trim() !== "" && Number.isFinite(price) && price > 0) {
      errors[row.key] = "Remove sale prices for coming soon";
    }
  }
  return errors;
}

export const EDIT_SECTIONS = [
  { id: "basics", label: "Basics" },
  { id: "photos", label: "Photos" },
  { id: "variants", label: "Variants" },
  { id: "details", label: "Details" },
  { id: "waitlist", label: "Waitlist" },
  { id: "publishing", label: "Publishing" },
] as const;