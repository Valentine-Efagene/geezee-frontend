import type { ProductListItem } from "@/lib/catalog";
import { fetchCatalogJson } from "@/lib/catalog-fetch";
import { publicApiUrl } from "@/lib/env";
import { fallbackHome } from "@/lib/home-fallback";

function fallbackCatalog(): ProductListItem[] {
  const seen = new Set<string>();
  const out: ProductListItem[] = [];
  for (const p of [...fallbackHome.newThisSeason, ...fallbackHome.featured]) {
    if (seen.has(p.slug)) continue;
    seen.add(p.slug);
    out.push(p);
  }
  return out;
}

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
    return fallbackCatalog().map(normalizeListItem);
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