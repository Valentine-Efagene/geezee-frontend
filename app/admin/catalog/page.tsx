"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button, linkButtonClassName } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import {
  deleteAdminProduct,
  listAdminProducts,
  type AdminProductListItem,
} from "@/lib/admin-catalog";

function formatNaira(kobo: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(kobo / 100);
}

export default function AdminCatalogPage() {
  const [items, setItems] = useState<AdminProductListItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    listAdminProducts()
      .then(setItems)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load products"),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function onDelete(id: string, name: string) {
    if (!confirm(`Delete “${name}”?`)) return;
    try {
      await deleteAdminProduct(id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl text-stone-900">Catalog</h1>
        <Link
          href="/admin/catalog/new"
          className={linkButtonClassName({ variant: "primary" })}
        >
          New product
        </Link>
      </div>
      {error ? (
        <p className="mt-4 text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      {loading ? (
        <PageLoader className="mt-4 py-10" label="Loading catalog" />
      ) : (
        <ul className="mt-6 divide-y divide-stone-200 border border-stone-200 rounded-lg bg-white">
          {items.map((p) => (
            <li
              key={p.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-stone-900">{p.name}</p>
                <p className="text-xs text-stone-500">
                  {p.slug} · {formatNaira(p.priceKobo)} · stock {p.stockTotal}
                </p>
                <p className="mt-1 text-xs">
                  {p.isPublished ? (
                    <span className="text-emerald-700">Published</span>
                  ) : (
                    <span className="text-amber-700">Draft</span>
                  )}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link
                  href={`/admin/catalog/${p.id}/edit`}
                  className={linkButtonClassName({
                    variant: "secondary",
                    size: "sm",
                  })}
                >
                  Edit
                </Link>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(p.id, p.name)}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}