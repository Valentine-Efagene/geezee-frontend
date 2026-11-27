export type ProductListItem = {
  id: string;
  slug: string;
  name: string;
  texture: string;
  colour: string;
  laceType: string;
  isNewSeason: boolean;
  imageUrl: string | null;
  priceKobo: number;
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
  colour: string;
  laceType: string;
  isNewSeason: boolean;
  media: { id: string; url: string; alt: string | null; kind: string }[];
  variants: {
    id: string;
    sku: string;
    label: string;
    length: string | null;
    density: string | null;
    priceKobo: number;
    stock: number;
    isDefault: boolean;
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

function apiBase() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
}

async function catalogGet<T>(path: string): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, {
    next: { revalidate: 30 },
  });
  if (!res.ok) {
    throw new Error(`Catalog request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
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

export function getProduct(slug: string) {
  return catalogGet<ProductDetail>(`/products/${slug}`);
}