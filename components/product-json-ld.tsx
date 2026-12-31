import { productJsonLd } from "@/lib/seo-product";
import type { ProductDetail } from "@/lib/catalog";
import type { ProductReviews } from "@/lib/reviews";

export function ProductJsonLd({
  product,
  reviews,
}: {
  product: ProductDetail;
  reviews: ProductReviews | null;
}) {
  const json = productJsonLd(product, reviews);
  return (
    <script
      type="application/ld+json"
      // Escaped so product text can never close the script tag.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(json).replace(/</g, "\\u003c"),
      }}
    />
  );
}