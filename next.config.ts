import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.dirname(fileURLToPath(import.meta.url));

/** Resolved during `next build` so Amplify SSR has a baked origin at request time. */
function resolvePublicSiteUrl(): string | undefined {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const branch = process.env.AWS_BRANCH?.trim();
  const appId = process.env.AWS_APP_ID?.trim();
  if (branch && appId) {
    return `https://${branch}.${appId}.amplifyapp.com`;
  }

  return undefined;
}

const bakedSiteUrl = resolvePublicSiteUrl();

const nextConfig: NextConfig = {
  // UAT builds go elsewhere so they never replace a normal build.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  outputFileTracingRoot: repoRoot,
  ...(bakedSiteUrl
    ? { env: { NEXT_PUBLIC_SITE_URL: bakedSiteUrl } }
    : {}),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.cloudfront.net",
      },
    ],
  },
};

export default nextConfig;