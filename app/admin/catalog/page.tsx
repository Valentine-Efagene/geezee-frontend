"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button, linkButtonClassName } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageLoader } from "@/components/ui/page-loader";
import {
  deleteAdminProduct,
  listAdminProducts,
  type AdminProductListItem,
} from "@/lib/admin-catalog";
import { defaultProductImage } from "@/lib/placeholder-media";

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
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  useEffect(() => {
    const refresh = () => load();
    window.addEventListener("geezee:catalog-changed", refresh);
    return () => window.removeEventListener("geezee:catalog-changed", refresh);
  }, [load]);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminProduct(deleteTarget.id);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="min-w-0 max-w-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="min-w-0 font-serif text-2xl text-stone-900">Catalog</h1>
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
        <ul className="mt-6 grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((p) => (
            <li
              key={p.id}
              className="flex min-w-0 flex-col overflow-hidden rounded-none border border-stone-200 bg-white"
            >
              <div className="relative aspect-[4/3] min-w-0 bg-stone-100">
                <Image
                  src={p.imageUrl ?? defaultProductImage}
                  alt={p.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100%, (max-width: 1280px) 50vw, 33vw"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-stone-900">{p.name}</p>
                <p className="truncate text-xs text-stone-500">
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
              <div className="flex shrink-0 flex-wrap gap-2">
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
                  onClick={() => setDeleteTarget({ id: p.id, name: p.name })}
                >
                  Delete
                </Button>
              </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
        title={
          deleteTarget ? `Delete “${deleteTarget.name}”?` : "Delete product?"
        }
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        confirming={deleting}
        destructive
      />
    </div>
  );
}