"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SaleForm } from "@/components/admin/sale-form";
import { AdminSettingsFormSkeleton } from "@/components/ui/skeleton-layouts";
import { fetchSale } from "@/lib/admin-sales";
import type { Sale } from "@/lib/sales";

export default function EditSalePage() {
  const { id } = useParams<{ id: string }>();
  const [sale, setSale] = useState<Sale | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSale(id)
      .then(setSale)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Could not load this sale"),
      );
  }, [id]);

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        {error}
      </p>
    );
  }
  return sale ? <SaleForm sale={sale} /> : <AdminSettingsFormSkeleton />;
}
