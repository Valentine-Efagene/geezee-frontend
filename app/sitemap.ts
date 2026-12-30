import type { MetadataRoute } from "next";
import { fetchPublishedProductSlugs } from "@/lib/catalog";
import { POLICIES } from "@/lib/shop-pages";
import { assertSiteUrlConfigured, siteUrl } from "@/lib/site";

assertSiteUrlConfigured();

// A build made while the API is down leaves products out, so look again every hour.
export const revalidate = 3600;

/** Next.js fails the whole build when one page takes over 60 seconds. */
const PRODUCTS_TIMEOUT_MS = 15_000;

async function productSlugs(): Promise<string[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error("Products took too long")),
      PRODUCTS_TIMEOUT_MS,
    );
  });
  try {
    return await Promise.race([fetchPublishedProductSlugs(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

const STATIC_PATHS = [
  "",
  "/shop",
  "/about",
  "/contact",
  "/track",
  "/cancellations",
  "/faq",
  "/policies",
  ...POLICIES.map((policy) => `/policies/${policy.slug}`),
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();
  const staticEntries = STATIC_PATHS.map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  let productEntries: MetadataRoute.Sitemap = [];
  try {
    const slugs = await productSlugs();
    productEntries = slugs.map((slug) => ({
      url: `${base}/products/${slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));
  } catch {
    productEntries = [];
  }

  return [...staticEntries, ...productEntries];
}