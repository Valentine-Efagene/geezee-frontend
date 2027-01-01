import type { MetadataRoute } from "next";
import { assertSiteUrlConfigured, siteUrl } from "@/lib/site";

assertSiteUrlConfigured();

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/", "/checkout/", "/login", "/dashboard", "/connect/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}