"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { DeleteProductConfirmDialog } from "@/components/admin/delete-product-dialog";
import { Button, linkButtonClassName } from "@/components/ui/button";
import { AdminCatalogGridSkeleton } from "@/components/ui/skeleton-layouts";
import {
  deleteAdminProduct,
  listAdminProducts,
  type AdminProductListItem,
} from "@/lib/admin-catalog";
import {
  CATALOG_CHANGED_EVENT,
  dispatchCatalogChanged,
  type CatalogChangedDetail,
} from "@/lib/catalog-events";
import { ProductStatusBadge } from "@/components/admin/product-status-badge";
import { revalidateStorefrontCatalog } from "@/lib/revalidate-catalog-client";
import { defaultProductImage } from "@/lib/placeholder-media";
import type { ProductStatus } from "@/lib/product-status";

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
    slug: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback((opts?: { silent?: boolean }) => {
    if (!opts?.silent) setLoading(true);
    listAdminProducts()
      .then(setItems)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load products"),
      )
      .finally(() => {
        if (!opts?.silent) setLoading(false);
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const refresh = (event: Event) => {
      const detail = (event as CustomEvent<CatalogChangedDetail>).detail;
      if (detail?.deletedProductId) {
        setItems((prev) =>
          prev.filter((p) => p.id !== detail.deletedProductId),
        );
      }
      load({ silent: true });
    };
    window.addEventListener(CATALOG_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(CATALOG_CHANGED_EVENT, refresh);
  }, [load]);

  async function confirmDelete() {
    if (!deleteTarget) return;
    const { id: deletedId, slug } = deleteTarget;
    setDeleting(true);
    try {
      await deleteAdminProduct(deletedId);
      await revalidateStorefrontCatalog({ slug });
      setDeleteTarget(null);
      setItems((prev) => prev.filter((p) => p.id !== deletedId));
      dispatchCatalogChanged({ deletedProductId: deletedId });
      load({ silent: true });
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
          <Icon icon={Plus} className="mr-1.5 size-4" />
          New product
        </Link>
      </div>
      {error ? (
        <p className="mt-4 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      {loading ? (
        <AdminCatalogGridSkeleton />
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
                  {p.slug}
                  {p.status === "coming_soon"
                    ? " · Coming soon · No price"
                    : p.priceKobo > 0
                      ? ` · ${formatNaira(p.priceKobo)}`
                      : " · No price"}
                  {p.status === "published" ? ` · stock ${p.stockTotal}` : ""}
                  {p.waitlistCount > 0 ? ` · ${p.waitlistCount} on waitlist` : ""}
                </p>
                <p className="mt-2">
                  <ProductStatusBadge status={(p.status ?? (p.isPublished ? "published" : "draft")) as ProductStatus} />
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link
                  href={`/admin/catalog/${p.id}/edit`}
                  className={linkButtonClassName({
                    variant: "secondary",
                    size: "sm",
                    className: "gap-1.5",
                  })}
                >
                  <Icon icon={Pencil} className="size-3.5" />
                  Edit
                </Link>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => setDeleteTarget({ id: p.id, slug: p.slug, name: p.name })}
                >
                  <Icon icon={Trash2} className="size-3.5" />
                  Delete
                </Button>
              </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {deleteTarget ? (
        <DeleteProductConfirmDialog
          open
          onOpenChange={(open) => {
            if (!open && !deleting) setDeleteTarget(null);
          }}
          productName={deleteTarget.name}
          onConfirm={confirmDelete}
          confirming={deleting}
        />
      ) : null}
    </div>
  );
}