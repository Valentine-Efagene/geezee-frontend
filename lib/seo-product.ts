import { colourText } from "@/lib/colours";
import type { Metadata } from "next";
import type { ProductDetail } from "@/lib/catalog";
import type { ProductReviews } from "@/lib/reviews";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/site-metadata";
import { siteUrl } from "@/lib/site";

export function productPageMetadata(product: ProductDetail): Metadata {
  const description =
    product.description?.trim().slice(0, 160) ||
    `${product.name} — ${product.texture} ${colourText(product)} lace unit. ${DEFAULT_DESCRIPTION}`;
  const cover =
    product.media.find((m) => m.kind === "image")?.url ??
    product.media[0]?.url;
  const images = cover
    ? [{ url: cover, alt: product.name }]
    : [{ url: "/og-image.jpg", width: 1200, height: 630, alt: SITE_NAME }];

  const title = product.comingSoon
    ? `${product.name} (coming soon)`
    : product.name;

  return {
    title,
    description,
    openGraph: {
      type: "website",
      title,
      description,
      url: `${siteUrl()}/products/${product.slug}`,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images.map((i) => (typeof i === "string" ? i : i.url)),
    },
    alternates: {
      canonical: `/products/${product.slug}`,
    },
  };
}

export function productJsonLd(
  product: ProductDetail,
  reviews: ProductReviews | null,
) {
  const url = `${siteUrl()}/products/${product.slug}`;
  const image =
    product.media.find((m) => m.kind === "image")?.url ??
    product.media[0]?.url;
  const prices = product.variants
    .map((v) => v.priceKobo)
    .filter((p) => p > 0);
  const lowPrice = prices.length ? Math.min(...prices) : undefined;
  const inStock = product.variants.some((v) => v.stock > 0 && v.priceKobo > 0);

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? undefined,
    image: image ? [image] : undefined,
    url,
    brand: { "@type": "Brand", name: SITE_NAME },
    category: product.collectionSlugs?.[0] ?? "Wigs",
  };

  if (!product.comingSoon && lowPrice != null) {
    data.offers = {
      "@type": "Offer",
      url,
      priceCurrency: "NGN",
      price: (lowPrice / 100).toFixed(2),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    };
  }

  if (reviews?.count) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: reviews.average,
      reviewCount: reviews.count,
    };
  }

  return data;
}