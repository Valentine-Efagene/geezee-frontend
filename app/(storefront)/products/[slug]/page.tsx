import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/product-detail";
import { ProductRelated } from "@/components/product-related";
import { getProduct } from "@/lib/catalog";
import { loadRelatedProducts } from "@/lib/related-products";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let product;
  try {
    product = await getProduct(slug);
  } catch {
    notFound();
  }

  const related = await loadRelatedProducts(product);

  return (
    <>
      <ProductDetailView product={product} />
      <ProductRelated products={related} />
    </>
  );
}