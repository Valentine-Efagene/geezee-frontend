import type { ProductListItem } from "@/lib/catalog";
import { colourText } from "@/lib/colours";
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

/** Long enough for the API to wake up, short enough that a stuck request does not look like an endless load. */
export const SEARCH_TIMEOUT_MS = 15_000;

export async function loadSearchCatalog(
  timeoutMs = SEARCH_TIMEOUT_MS,
): Promise<ProductListItem[]> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  // Raced as well as aborted, because the waits between retries do not listen to the signal.
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error("Search took too long"));
      controller.abort();
    }, timeoutMs);
  });
  try {
    const items = await Promise.race([
      fetchCatalogJson<ProductListItem[]>(`${publicApiUrl()}/products`, {
        signal: controller.signal,
      }),
      timeout,
    ]);
    return items.map(normalizeListItem);
  } finally {
    clearTimeout(timer);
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
      colourText(p),
      p.laceType,
      p.slug,
      ...(p.collectionSlugs ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}