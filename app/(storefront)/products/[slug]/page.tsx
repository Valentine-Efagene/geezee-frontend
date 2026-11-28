import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/product-detail";
import { getProduct } from "@/lib/catalog";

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

  return <ProductDetailView product={product} />;
}