import type {
  AdminProductDetail,
  CreateProductInput,
} from "@/lib/admin-catalog";
import type { BasicsFormState } from "./step-basics";
import type { VariantRow } from "./step-variants";
import { rowColours } from "@/lib/colours";
import type { ProductStatus } from "@/lib/product-status";
import { slugifyProductName } from "@/lib/slugify";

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

/** Legacy API placeholder row (₦1 draft SKU) — omit from saves and storefront pricing. */
export function isLegacyPlaceholderVariant(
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

/** All variants in DB, including unpriced rows. */
export function variantsToRows(p: AdminProductDetail): VariantRow[] {
  return p.variants.filter((v) => !isLegacyPlaceholderVariant(v)).map((v) => ({
    key: v.id,
    id: v.id,
    sku: v.sku,
    label: v.label,
    length: v.length ?? "",
    density: v.density ?? "",
    priceNaira: v.priceKobo > 0 ? String(v.priceKobo / 100) : "",
    stock: String(v.stock),
    loadedStock: v.stock,
    isDefault: v.isDefault,
    colour: v.colour === p.colour ? "" : v.colour,
  }));
}

/** Rows for the chosen lengths, named after their colour when it is not the main one. */
export function newVariantRows(input: {
  slug: string;
  lengths: string[];
  density: string;
  colour: string;
  mainColour: string;
  price: string;
  stock: string;
}): VariantRow[] {
  const [colour = ""] = rowColours(input.mainColour, [input]).filter(
    (c) => c.toLowerCase() !== input.mainColour.trim().toLowerCase(),
  );
  return input.lengths.map((length) => ({
    key: randomKey(),
    sku: [
      input.slug || "product",
      slugifyProductName(colour),
      length.replace(/"/g, ""),
      input.density.replace("%", ""),
    ]
      .filter(Boolean)
      .join("-")
      .toLowerCase(),
    label: `${length} · ${input.density}`,
    length,
    density: input.density,
    colour,
    priceNaira: input.price,
    stock: input.stock || "0",
    isDefault: false,
  }));
}

/** @param saved the main colour as last saved, whose photos and rows take the new name. */
export function variantsForSave(
  rows: VariantRow[],
  status: ProductStatus,
  colour: string,
  saved?: string,
): CreateProductInput["variants"] {
  if (rows.length === 0) {
    return [];
  }
  const main = colour.trim();
  if (
    saved &&
    main.toLowerCase() !== saved.toLowerCase() &&
    rows.some((r) => !r.colour.trim()) &&
    rows.some((r) => r.colour.trim().toLowerCase() === main.toLowerCase())
  ) {
    throw new Error(
      `Some variants are already in ${main}. To make it the main colour, first type ${saved} as the colour of the others.`,
    );
  }
  return rowsToVariants(rows, {
    allowZeroPrice: status !== "published",
  }).map((v, i) => ({ ...v, colour: rows[i]!.colour.trim() || main }));
}

export function rowsToVariants(
  rows: VariantRow[],
  opts?: { allowZeroPrice?: boolean },
): NonNullable<CreateProductInput["variants"]> {
  const allowZeroPrice = opts?.allowZeroPrice ?? false;
  return rows.map((r) => {
    const trimmed = r.priceNaira.trim();
  const priceKobo =
      trimmed === ""
        ? 0
        : Math.round(Number.parseFloat(r.priceNaira) * 100);
    if (!Number.isFinite(priceKobo) || priceKobo < 0) {
      throw new Error(`Invalid price for ${r.label || r.sku}`);
    }
    if (!allowZeroPrice && priceKobo <= 0) {
      throw new Error(`Price required for ${r.label || r.sku}`);
    }
    return {
      id: r.id,
      sku: r.sku.trim(),
      label: r.label.trim() || r.sku.trim(),
      length: r.length || undefined,
      density: r.density || undefined,
      priceKobo,
      stock: Number.parseInt(r.stock, 10) || 0,
      expectedStock: r.loadedStock,
      isDefault: r.isDefault,
    };
  });
}

/** Price and stock columns: needed to publish, and kept in view while any row still has a price. */
export function showsPricing(rows: VariantRow[], status: ProductStatus) {
  return (
    status === "published" ||
    rows.some((r) => Number.parseFloat(r.priceNaira) > 0)
  );
}

export function validateVariantRows(
  rows: VariantRow[],
  status: ProductStatus,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const seen = new Map<string, string>();
  for (const row of rows) {
    if (!row.sku.trim()) {
      errors[row.key] = "SKU is required";
      continue;
    }
    if (row.sku.trim()) {
      const other = seen.get(row.sku.trim().toLowerCase());
      if (other) {
        errors[row.key] =
          "This SKU is already used by another variant. Each SKU must be unique.";
      } else {
        seen.set(row.sku.trim().toLowerCase(), row.key);
      }
    }
    const price = Number.parseFloat(row.priceNaira);
    if (status === "published") {
      if (row.priceNaira.trim() === "") {
        errors[row.key] = "Price is required";
      } else if (!Number.isFinite(price) || price < 0) {
        errors[row.key] = "Enter a valid price";
      } else if (price === 0) {
        errors[row.key] = "Price must be greater than zero";
      }
    } else if (status === "coming_soon" && price > 0) {
      errors[row.key] = "Remove the price for coming soon";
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