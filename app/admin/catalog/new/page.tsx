"use client";

import { useRouter } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { createAdminProduct } from "@/lib/admin-catalog";

export default function NewProductPage() {
  const router = useRouter();

  return (
    <>
      <h1 className="font-serif text-2xl text-stone-900">New product</h1>
      <ProductForm
        onSubmit={async (data) => {
          const created = await createAdminProduct(data);
          router.push(`/admin/catalog/${created.id}/edit`);
        }}
      />
    </>
  );
}