/** Canonical storefront origin (no trailing slash). */
export function siteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");

  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be set for production builds (sitemap, robots, canonical URLs).",
    );
  }

  return "http://localhost:3000";
}

/** Call at build time for routes that must have a public origin (sitemap, robots). */
export function assertSiteUrlConfigured() {
  siteUrl();
}