"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ProductListingWizard } from "@/components/admin/product-listing-wizard/product-listing-wizard";
import { PageLoader } from "@/components/ui/page-loader";
import {
  getAdminProduct,
  type AdminProductDetail,
} from "@/lib/admin-catalog";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const id = params.id;
  const [product, setProduct] = useState<AdminProductDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  const initialStep = Number.parseInt(searchParams.get("step") ?? "1", 10);

  const load = useCallback(() => {
    getAdminProduct(id)
      .then(setProduct)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load product"),
      );
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }
  if (!product) {
    return <PageLoader className="py-8" label="Loading product" />;
  }

  return (
    <ProductListingWizard
      mode="edit"
      productId={id}
      initialProduct={product}
      initialStep={
        Number.isFinite(initialStep) && initialStep >= 1 && initialStep <= 4
          ? initialStep
          : 1
      }
    />
  );
}