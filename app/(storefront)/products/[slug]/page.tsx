import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/product-detail";
import { ProductJsonLd } from "@/components/product-json-ld";
import { ProductRelated } from "@/components/product-related";
import { getProduct } from "@/lib/catalog";
import { CatalogHttpError } from "@/lib/catalog-fetch";
import { loadRelatedProducts } from "@/lib/related-products";
import { productPageMetadata } from "@/lib/seo-product";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await getProduct(slug);
    return productPageMetadata(product);
  } catch {
    return { title: "Product" };
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;

  let product;
  try {
    product = await getProduct(slug);
  } catch (error) {
    if (error instanceof CatalogHttpError && error.status === 404) notFound();
    // Anything else is an outage, not a missing product: see error.tsx.
    throw error;
  }

  const related = await loadRelatedProducts(product);

  return (
    <>
      <ProductJsonLd product={product} />
      <ProductDetailView product={product} />
      <ProductRelated products={related} />
    </>
  );
}