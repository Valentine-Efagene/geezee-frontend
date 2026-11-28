"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ProductEditView } from "@/components/admin/product-listing-wizard/product-edit-view";
import { PageLoader } from "@/components/ui/page-loader";
import {
  getAdminProduct,
  type AdminProductDetail,
} from "@/lib/admin-catalog";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [product, setProduct] = useState<AdminProductDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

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
    <ProductEditView
      productId={id}
      initialProduct={product}
      onRefresh={load}
    />
  );
}