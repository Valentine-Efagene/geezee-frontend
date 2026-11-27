"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ProductForm } from "@/components/admin/product-form";
import { PageLoader } from "@/components/ui/page-loader";
import {
  getAdminProduct,
  updateAdminProduct,
  uploadProductImage,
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
    <>
      <h1 className="font-serif text-2xl text-stone-900">Edit product</h1>
      <ProductForm
        initial={product}
        onSubmit={async (data) => {
          await updateAdminProduct(id, data);
          load();
        }}
        onUploadImage={async (file) => {
          const updated = await uploadProductImage(id, file);
          setProduct(updated);
        }}
      />
    </>
  );
}