function normalizeOrigin(origin: string): string {
  return origin.replace(/\/$/, "");
}

/** Amplify default branch URL: https://{branch}.{appId}.amplifyapp.com */
function amplifyDefaultSiteUrl(): string | null {
  const branch = process.env.AWS_BRANCH?.trim();
  const appId = process.env.AWS_APP_ID?.trim();
  if (!branch || !appId) return null;
  return normalizeOrigin(`https://${branch}.${appId}.amplifyapp.com`);
}

/** Canonical storefront origin (no trailing slash). */
export function siteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) return normalizeOrigin(fromEnv);

  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return normalizeOrigin(`https://${vercel}`);

  const amplify = amplifyDefaultSiteUrl();
  if (amplify) return amplify;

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