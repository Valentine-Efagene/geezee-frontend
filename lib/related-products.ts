import type { ProductDetail, ProductListItem } from "@/lib/catalog";
import { listProducts } from "@/lib/catalog";

function dedupeRelated(
  product: ProductDetail,
  items: ProductListItem[],
  limit: number,
): ProductListItem[] {
  const seen = new Set<string>();
  const out: ProductListItem[] = [];
  for (const p of items) {
    if (p.slug === product.slug || seen.has(p.id)) continue;
    seen.add(p.id);
    out.push(p);
    if (out.length >= limit) break;
  }
  return out;
}

export async function loadRelatedProducts(
  product: ProductDetail,
  limit = 4,
): Promise<ProductListItem[]> {
  const rangeSlug =
    product.collectionSlugs.find((s) => s === "classic" || s === "elite") ??
    product.collectionSlugs[0];

  let merged: ProductListItem[] = [];

  if (rangeSlug) {
    try {
      merged = await listProducts({ collection: rangeSlug });
    } catch {
      merged = [];
    }
  }

  let related = dedupeRelated(product, merged, limit);
  if (related.length >= limit) return related;

  try {
    const byTexture = await listProducts({ texture: product.texture });
    related = dedupeRelated(product, [...related, ...byTexture], limit);
  } catch {
    // keep partial related
  }

  return related;
}