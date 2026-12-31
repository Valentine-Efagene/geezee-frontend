import type { ProductStatus } from "@/lib/product-status";

export type ProductListItem = {
  id: string;
  slug: string;
  name: string;
  texture: string;
  /** The main colour. See `colours` for all of them. */
  colour: string;
  colours?: string[];
  laceType: string;
  isNewSeason: boolean;
  status: ProductStatus;
  comingSoon: boolean;
  /** Its options that are not in stock can be pre-ordered. */
  preorder?: boolean;
  imageUrl: string | null;
  priceKobo: number;
  maxPriceKobo: number;
  /** What the cheapest option usually costs, while it is in a sale. */
  wasPriceKobo?: number | null;
  collectionSlugs: string[];
  inStock: boolean;
};

export type ProductDetail = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  careGuide: string | null;
  deliveryInfo: string | null;
  texture: string;
  /** The main colour. See `colours` for all of them. */
  colour: string;
  colours?: string[];
  laceType: string;
  isNewSeason: boolean;
  status: ProductStatus;
  comingSoon: boolean;
  /** Its options that are not in stock can be pre-ordered. */
  preorder?: boolean;
  media: { id: string; url: string; alt: string | null; kind: string; colour?: string | null }[];
  variants: {
    id: string;
    sku: string;
    label: string;
    length: string | null;
    density: string | null;
    priceKobo: number;
    /** The usual price, while it is in a sale. */
    wasPriceKobo?: number | null;
    stock: number;
    isDefault: boolean;
    colour?: string;
    /** The label, with the colour when there is a choice of them. */
    optionLabel?: string;
  }[];
  collectionSlugs: string[];
};

export type HomePayload = {
  tagline: string;
  heroImageUrl: string;
  featured: ProductListItem[];
  newThisSeason: ProductListItem[];
  trust: { title: string; body: string }[];
};

import { fetchCatalogJson } from "@/lib/catalog-fetch";
import { publicApiUrl } from "@/lib/env";

function apiBase() {
  return publicApiUrl();
}

async function catalogGet<T>(
  path: string,
  tags: string[] = ["catalog"],
): Promise<T> {
  return fetchCatalogJson<T>(`${apiBase()}${path}`, {
    next: { revalidate: 30, tags },
  });
}

export function getHome() {
  return catalogGet<HomePayload>("/home");
}

/** Returns null when the API is unreachable (used for preview fallback on the home page). */
export async function getHomeOptional(): Promise<HomePayload | null> {
  try {
    return await catalogGet<HomePayload>("/home");
  } catch {
    return null;
  }
}

export function listProducts(params?: Record<string, string>) {
  const q = new URLSearchParams(params).toString();
  return catalogGet<ProductListItem[]>(`/products${q ? `?${q}` : ""}`);
}

/** The lengths, in inches, and prices the shop has. */
export type CatalogFilters = {
  lengths: number[];
  minPriceKobo: number | null;
  maxPriceKobo: number | null;
};

export function getCatalogFilters() {
  return catalogGet<CatalogFilters>("/catalog/filters");
}

/**
 * Never cached. With a cache, the first visitor after a sale was shown the old stock while the page refreshed behind
 * them, for as long as nobody else had opened it. React still shares one request between the page and its metadata.
 */
export function getProduct(slug: string) {
  return fetchCatalogJson<ProductDetail>(`${apiBase()}/products/${slug}`, {
    cache: "no-store",
  });
}

export async function fetchPublishedProductSlugs(): Promise<string[]> {
  const items = await listProducts();
  return items.map((p) => p.slug);
}