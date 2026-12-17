import { productJsonLd } from "@/lib/seo-product";
import type { ProductDetail } from "@/lib/catalog";

export function ProductJsonLd({ product }: { product: ProductDetail }) {
  const json = productJsonLd(product);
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