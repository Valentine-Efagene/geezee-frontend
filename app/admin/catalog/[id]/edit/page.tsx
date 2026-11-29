"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ProductEditView } from "@/components/admin/product-listing-wizard/product-edit-view";
import { linkButtonClassName } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import {
  getAdminProduct,
  type AdminProductDetail,
} from "@/lib/admin-catalog";
import { ApiHttpError } from "@/lib/api";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [product, setProduct] = useState<AdminProductDetail | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setNotFound(false);
    setError(null);
    getAdminProduct(id)
      .then(setProduct)
      .catch((err) => {
        if (err instanceof ApiHttpError && err.status === 404) {
          setNotFound(true);
          setProduct(null);
          return;
        }
        setError(
          err instanceof Error ? err.message : "Could not load product",
        );
      });
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (notFound) {
    return (
      <div className="mx-auto min-w-0 max-w-lg py-16 text-center">
        <h1 className="font-serif text-2xl text-stone-900">
          This product no longer exists
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          It may have been deleted or the link is outdated.
        </p>
        <Link
          href="/admin/catalog"
          className={`${linkButtonClassName({ variant: "secondary" })} mt-8 inline-flex`}
        >
          Back to catalog
        </Link>
      </div>
    );
  }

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