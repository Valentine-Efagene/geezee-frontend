import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";

export const SITE_NAME = "Geezee Hairs";

export const DEFAULT_DESCRIPTION =
  "Premium wigs and lace units in Nigeria. Straight, wavy, and curly edits with nationwide delivery.";

/** Used wherever a page has no picture of its own. Absolute, because some chat apps ignore relative addresses. */
export const DEFAULT_SHARE_IMAGE = {
  url: `${siteUrl()}/og-image.jpg`,
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Geezee Hairs, The Crown Boutique: gold GZ monogram with a crown, on cream",
};

export const rootMetadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: {
    icon: [
      {
        url: "/icon-light.png",
        type: "image/png",
        sizes: "32x32",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark.png",
        type: "image/png",
        sizes: "32x32",
        media: "(prefers-color-scheme: dark)",
      },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_SHARE_IMAGE],
  },
};