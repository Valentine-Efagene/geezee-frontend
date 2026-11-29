import { productJsonLd } from "@/lib/seo-product";
import type { ProductDetail } from "@/lib/catalog";

export function ProductJsonLd({ product }: { product: ProductDetail }) {
  const json = productJsonLd(product);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}