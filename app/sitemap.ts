import type { MetadataRoute } from "next";
import { fetchPublishedProductSlugs } from "@/lib/catalog";
import { POLICIES } from "@/lib/policies";
import { assertSiteUrlConfigured, siteUrl } from "@/lib/site";

assertSiteUrlConfigured();

const STATIC_PATHS = [
  "",
  "/shop",
  "/about",
  "/contact",
  "/track",
  "/cancellations",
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
    const slugs = await fetchPublishedProductSlugs();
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