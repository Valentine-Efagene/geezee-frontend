import type { ProductListItem } from "@/lib/catalog";
import { fetchCatalogJson } from "@/lib/catalog-fetch";
import { publicApiUrl } from "@/lib/env";

function normalizeListItem(p: ProductListItem): ProductListItem {
  return {
    ...p,
    collectionSlugs: p.collectionSlugs ?? [],
    maxPriceKobo: p.maxPriceKobo ?? p.priceKobo,
    inStock: p.inStock ?? true,
  };
}

export async function loadSearchCatalog(): Promise<ProductListItem[]> {
  try {
    const items = await fetchCatalogJson<ProductListItem[]>(
      `${publicApiUrl()}/products`,
    );
    return items.map(normalizeListItem);
  } catch {
    return [];
  }
}

export function filterSearchProducts(
  products: ProductListItem[],
  query: string,
): ProductListItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return products;
  return products.filter((p) => {
    const haystack = [
      p.name,
      p.texture,
      p.colour,
      p.laceType,
      p.slug,
      ...(p.collectionSlugs ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}