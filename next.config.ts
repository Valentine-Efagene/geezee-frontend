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

const apiOrigin = new URL(
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:30001",
).origin;

/**
 * Only reported for now, never enforced. Paystack is a page the shopper is sent to, so it needs nothing here.
 * Inline scripts stay allowed: Next adds its own to every page, and giving each a nonce would end static pages.
 */
const strictPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/client${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
  "img-src 'self' data: blob: https://*.cloudfront.net https://images.unsplash.com",
  "media-src 'self' blob: https://*.cloudfront.net",
  "font-src 'self'",
  // Photos and videos are uploaded straight to S3.
  `connect-src 'self' ${apiOrigin} https://*.amazonaws.com https://accounts.google.com/gsi/`,
  "frame-src https://accounts.google.com/gsi/",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "report-uri /api/csp-report",
].join("; ");

const nextConfig: NextConfig = {
  // UAT builds go elsewhere so they never replace a normal build.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  outputFileTracingRoot: repoRoot,
  // Only for the local dev stack: a smaller image, and photos from an address on this computer.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  ...(bakedSiteUrl
    ? { env: { NEXT_PUBLIC_SITE_URL: bakedSiteUrl } }
    : {}),
  // Only for UAT, to report which source lines ran.
  productionBrowserSourceMaps: process.env.UAT_SOURCE_MAPS === "1",
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Other sites cannot show the shop or dashboard in a frame.
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "Content-Security-Policy-Report-Only", value: strictPolicy },
          // Browsers ignore this over plain HTTP, so local development is unaffected.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
    ];
  },
  images: {
    unoptimized: process.env.NEXT_IMAGES_UNOPTIMIZED === "1",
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