import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/product-detail";
import { ProductJsonLd } from "@/components/product-json-ld";
import { ProductRelated } from "@/components/product-related";
import { ProductReviewList } from "@/components/product-reviews";
import { getProduct } from "@/lib/catalog";
import { CatalogHttpError } from "@/lib/catalog-fetch";
import { loadRelatedProducts } from "@/lib/related-products";
import { getProductReviews } from "@/lib/reviews";
import { productPageMetadata } from "@/lib/seo-product";
import { getStoreContact } from "@/lib/store-settings";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ option?: string | string[]; colour?: string | string[] }>;
};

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

export default async function ProductPage({ params, searchParams }: PageProps) {
  const [{ slug }, { option, colour }] = await Promise.all([params, searchParams]);

  let product;
  try {
    product = await getProduct(slug);
  } catch (error) {
    if (error instanceof CatalogHttpError && error.status === 404) notFound();
    // Anything else is an outage, not a missing product: see error.tsx.
    throw error;
  }

  const [related, reviews, store] = await Promise.all([
    loadRelatedProducts(product),
    getProductReviews(slug),
    getStoreContact(),
  ]);

  return (
    <>
      <ProductJsonLd product={product} reviews={reviews} />
      <ProductDetailView
        // Following a link to another option or colour starts there.
        key={`${option}-${colour}`}
        product={product}
        optionId={typeof option === "string" ? option : undefined}
        colour={typeof colour === "string" ? colour : undefined}
        sizeGuide={store.sizeGuide}
        reviews={reviews}
      />
      {reviews && !product.comingSoon ? (
        <ProductReviewList slug={slug} reviews={reviews} />
      ) : null}
      <ProductRelated products={related} />
    </>
  );
}