"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DeleteProductConfirmDialog } from "@/components/admin/delete-product-dialog";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  deleteAdminProduct,
  deleteProductMedia,
  listAdminCollections,
  reorderProductMedia,
  updateAdminProduct,
  type AdminProductDetail,
  type CreateProductInput,
} from "@/lib/admin-catalog";
import { dispatchCatalogChanged } from "@/lib/catalog-events";
import { revalidateStorefrontCatalog } from "@/lib/revalidate-catalog-client";
import { EditSectionNav } from "./edit-section-nav";
import { ShopPreviewPanel } from "./shop-preview-panel";
import { StepBasics } from "./step-basics";
import { StepDetails } from "./step-details";
import { StepPhotos } from "./step-photos";
import { ProductWaitlistPanel } from "@/components/admin/product-waitlist-panel";
import { ProductStatusBadge } from "@/components/admin/product-status-badge";
import {
  isStorefrontVisible,
  productStatusLabel,
  type ProductStatus,
} from "@/lib/product-status";
import { StepPublishing } from "./step-publishing";
import { StepVariants } from "./step-variants";
import {
  placeholderVariant,
  productToBasics,
  randomKey,
  rowsToVariants,
  validateVariantRows,
  variantsToRows,
} from "./shared";
import {
  createMediaReorderSync,
  imageIdsInOrder,
  moveImageLocally,
  patchImageAlt,
  setCoverImageLocally,
  uploadImagesWithProgress,
} from "./product-media-actions";
import type { UploadProgressItem } from "./step-photos";

type Props = {
  productId: string;
  initialProduct: AdminProductDetail;
  onRefresh: () => void;
};

export function ProductEditView({
  productId,
  initialProduct,
  onRefresh,
}: Props) {
  const router = useRouter();
  const [product, setProduct] = useState(initialProduct);
  const [basics, setBasics] = useState(() => productToBasics(initialProduct));
  const [variantRows, setVariantRows] = useState(() =>
    variantsToRows(initialProduct),
  );
  const [collectionSlugs, setCollectionSlugs] = useState(
    initialProduct.collectionSlugs,
  );
  const [collections, setCollections] = useState<
    { slug: string; name: string }[]
  >([]);
  const [status, setStatus] = useState<ProductStatus>(
    initialProduct.status ??
      (initialProduct.isPublished ? "published" : "draft"),
  );
  const [selectedLengths, setSelectedLengths] = useState<string[]>([]);
  const [density, setDensity] = useState("200%");
  const [bulkPrice, setBulkPrice] = useState("");
  const [bulkStock, setBulkStock] = useState("");
  const [skuErrors, setSkuErrors] = useState<Record<string, string>>({});
  const [activeSection, setActiveSection] = useState("basics");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgressItem[]>([]);
  const [publishBusy, setPublishBusy] = useState(false);
  const [mediaReorderBusy, setMediaReorderBusy] = useState(false);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const lastSavedSlugRef = useRef(initialProduct.slug);
  const productRef = useRef(initialProduct);
  const mediaSyncRef = useRef<ReturnType<typeof createMediaReorderSync> | null>(
    null,
  );

  useLayoutEffect(() => {
    productRef.current = product;
  }, [product]);

  useEffect(() => {
    setProduct(initialProduct);
    setBasics(productToBasics(initialProduct));
    setVariantRows(variantsToRows(initialProduct));
    setCollectionSlugs(initialProduct.collectionSlugs);
    setStatus(
      initialProduct.status ??
        (initialProduct.isPublished ? "published" : "draft"),
    );
  }, [initialProduct]);

  useEffect(() => {
    listAdminCollections()
      .then(setCollections)
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    mediaSyncRef.current = createMediaReorderSync(
      productId,
      (next) => setProduct(next),
      setMediaReorderBusy,
    );
  }, [productId]);

  const effectiveSlug = basics.slug.trim();
  const colourMissing = !basics.colour.trim();
  const coverUrl = product.media.find((m) => m.kind === "image")?.url ?? null;
  const minPriceKobo = useMemo(() => {
    const prices = variantRows
      .map((r) => Math.round(Number.parseFloat(r.priceNaira) * 100))
      .filter((n) => Number.isFinite(n) && n > 0);
    return prices.length ? Math.min(...prices) : null;
  }, [variantRows]);

  const markDirty = useCallback(() => setDirty(true), []);

  function scrollToSection(id: string) {
    setActiveSection(id);
    sectionRefs.current[id]?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  const buildPayload = useCallback((): CreateProductInput => {
    return {
      slug: effectiveSlug,
      name: basics.name.trim(),
      description: basics.description.trim() || undefined,
      careGuide: basics.careGuide.trim() || undefined,
      deliveryInfo: basics.deliveryInfo.trim() || undefined,
      texture: basics.texture,
      colour: basics.colour.trim(),
      laceType: basics.laceType,
      isNewSeason: basics.isNewSeason,
      status,
      collectionSlugs,
      variants:
        variantRows.length > 0
          ? rowsToVariants(variantRows)
          : placeholderVariant(effectiveSlug),
    };
  }, [basics, collectionSlugs, effectiveSlug, status, variantRows]);

  async function handleSave() {
    if (!basics.name.trim() || !basics.colour.trim()) {
      toast.error("Fix required fields in Basics");
      return;
    }
    if (status === "published" && !variantRows.length) {
      toast.error("Add at least one variant before saving a published product");
      scrollToSection("variants");
      return;
    }
    if (status === "coming_soon") {
      if (!basics.description.trim()) {
        toast.error("Coming soon products need a description");
        scrollToSection("basics");
        return;
      }
      if (!collectionSlugs.length) {
        toast.error("Coming soon products need a collection");
        scrollToSection("details");
        return;
      }
    }
    if (variantRows.length) {
      const errors = validateVariantRows(variantRows, {
        requirePrice: status === "published",
      });
      setSkuErrors(errors);
      if (Object.keys(errors).length) {
        toast.error("Fix variant errors before saving");
        scrollToSection("variants");
        return;
      }
    }

    setSaving(true);
    try {
      if (mediaSyncRef.current) {
        await mediaSyncRef.current.schedule(
          imageIdsInOrder(productRef.current.media),
        );
      } else if (imageIdsInOrder(productRef.current.media).length > 0) {
        await reorderProductMedia(
          productId,
          imageIdsInOrder(productRef.current.media),
        );
      }
      const updated = await updateAdminProduct(productId, buildPayload());
      setProduct(updated);
      setStatus(
        updated.status ?? (updated.isPublished ? "published" : "draft"),
      );
      setVariantRows(variantsToRows(updated));
      setDirty(false);
      const previousSlug = lastSavedSlugRef.current;
      lastSavedSlugRef.current = updated.slug;
      await revalidateStorefrontCatalog({
        slug: updated.slug,
        previousSlug:
          previousSlug !== updated.slug ? previousSlug : undefined,
      });
      toast.success("Product saved");
      if (typeof window !== "undefined") {
        dispatchCatalogChanged();
      }
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function persistStatus(next: ProductStatus) {
    if (next === status) return;
    setPublishBusy(true);
    try {
      if (next === "published") {
        if (!basics.name.trim() || !basics.colour.trim() || !variantRows.length) {
          toast.error("Fix required fields in Basics and Variants before publishing");
          return;
        }
        const errors = validateVariantRows(variantRows, { requirePrice: true });
        setSkuErrors(errors);
        if (Object.keys(errors).length) {
          toast.error("Fix variant errors before publishing");
          scrollToSection("variants");
          return;
        }
      }
      if (next === "coming_soon") {
        if (!basics.description.trim() || !collectionSlugs.length) {
          toast.error("Coming soon needs a description and collection");
          return;
        }
        if (variantRows.length) {
          const errors = validateVariantRows(variantRows, { requirePrice: false });
          setSkuErrors(errors);
          if (Object.keys(errors).length) {
            toast.error("Remove sale prices before setting coming soon");
            scrollToSection("variants");
            return;
          }
        }
      }
      const previousSlug = lastSavedSlugRef.current;
      const updated = await updateAdminProduct(productId, {
        ...buildPayload(),
        status: next,
      });
      setProduct(updated);
      setStatus(
        updated.status ?? (updated.isPublished ? "published" : "draft"),
      );
      setVariantRows(variantsToRows(updated));
      setDirty(false);
      lastSavedSlugRef.current = updated.slug;
      await revalidateStorefrontCatalog({
        slug: updated.slug,
        previousSlug:
          previousSlug !== updated.slug ? previousSlug : undefined,
      });
      toast.success(`Status set to ${productStatusLabel(next)}`);
      if (typeof window !== "undefined") {
        dispatchCatalogChanged();
      }
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update status");
    } finally {
      setPublishBusy(false);
    }
  }

  async function handleUpload(files: FileList) {
    setUploadError(null);
    setUploading(true);
    setUploadProgress([]);
    const sortBase = product.media.filter((m) => m.kind === "image").length;
    try {
      const latest = await uploadImagesWithProgress(
        productId,
        basics.name.trim(),
        files,
        sortBase,
        setUploadProgress,
      );
      setProduct(latest);
      markDirty();
      await revalidateStorefrontCatalog({ slug: effectiveSlug });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      setUploadProgress([]);
    }
  }

  async function handleAltChange(mediaId: string, alt: string) {
    try {
      const updated = await patchImageAlt(productId, mediaId, alt);
      setProduct(updated);
      await revalidateStorefrontCatalog({ slug: effectiveSlug });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save alt text");
    }
  }

  function handleMoveMedia(mediaId: string, direction: "up" | "down") {
    setProduct((prev) => {
      const next = moveImageLocally(prev, mediaId, direction);
      if (!next) return prev;
      markDirty();
      void mediaSyncRef.current?.schedule(imageIdsInOrder(next.media));
      return next;
    });
  }

  function handleSetCover(mediaId: string) {
    setProduct((prev) => {
      const next = setCoverImageLocally(prev, mediaId);
      if (!next) return prev;
      markDirty();
      void mediaSyncRef.current?.schedule(imageIdsInOrder(next.media));
      return next;
    });
  }

  async function handleRemoveMedia(mediaId: string) {
    try {
      const updated = await deleteProductMedia(productId, mediaId);
      setProduct(updated);
      markDirty();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove photo");
    }
  }

  async function handleDeleteConfirm() {
    setDeleting(true);
    try {
      const slug = product.slug;
      await deleteAdminProduct(productId);
      await revalidateStorefrontCatalog({ slug });
      dispatchCatalogChanged({ deletedProductId: productId });
      setDeleteDialogOpen(false);
      router.push("/admin/catalog");
    } finally {
      setDeleting(false);
    }
  }

  function createVariantRows() {
    if (!selectedLengths.length) {
      toast.message("Select at least one length");
      return;
    }
    const slug = effectiveSlug || "product";
    const created = selectedLengths.map((length, i) => ({
      key: randomKey(),
      sku: `${slug}-${length.replace(/"/g, "")}-${density.replace("%", "")}`.toLowerCase(),
      label: `${length} · ${density}`,
      length,
      density,
      priceNaira: bulkPrice || "",
      stock: bulkStock || "0",
      isDefault: variantRows.length === 0 && i === 0,
    }));
    setVariantRows((rows) => [...rows, ...created]);
    markDirty();
  }

  return (
    <div className="mx-auto min-w-0 max-w-6xl">
      <nav className="text-sm text-stone-500" aria-label="Breadcrumb">
        <Link href="/admin/catalog" className="hover:text-stone-800">
          Catalog
        </Link>
        <span className="mx-2">/</span>
        <span className="text-stone-800">Edit product</span>
      </nav>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-full">
          <h1 className="font-serif text-2xl text-stone-900 break-words sm:text-3xl">
            {basics.name || "Edit product"}
          </h1>
          <ul className="mt-2 flex flex-wrap gap-2">
            <li>
              <ProductStatusBadge status={status} />
            </li>
            {isStorefrontVisible(status) ? (
              <StatusBadge tone="ok">Visible on shop</StatusBadge>
            ) : null}
            {product.waitlistCount > 0 ? (
              <StatusBadge tone="muted">
                {product.waitlistCount} on waitlist
              </StatusBadge>
            ) : null}
          </ul>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-stone-600">
          {isStorefrontVisible(status) ? (
            <li>
              <Link
                href={`/products/${effectiveSlug}`}
                className="hover:text-stone-900"
                target="_blank"
                rel="noopener noreferrer"
              >
                Preview on shop
              </Link>
            </li>
          ) : null}
          <li>
            <button
              type="button"
              className="cursor-not-allowed text-stone-400"
              title="Coming soon"
            >
              Duplicate product
            </button>
          </li>
        </ul>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 overflow-hidden rounded-none border border-stone-200 bg-white">
          <EditSectionNav
            activeId={activeSection}
            onNavigate={scrollToSection}
          />

          <div className="divide-y divide-stone-200 px-6 py-8 sm:px-8">
            <div
              ref={(el) => {
                sectionRefs.current.basics = el;
              }}
              className="scroll-mt-24 pb-10"
            >
              <StepBasics
                values={basics}
                onChange={(patch) => {
                  setBasics((b) => ({ ...b, ...patch }));
                  markDirty();
                }}
                colourError={colourMissing}
                slugPath={`/shop/${effectiveSlug || "…"}`}
                includeOptionalDetails={false}
              />
            </div>

            <div
              ref={(el) => {
                sectionRefs.current.photos = el;
              }}
              className="scroll-mt-24 py-10"
            >
              <StepPhotos
                productId={productId}
                productName={basics.name}
                media={product.media}
                uploading={uploading}
                uploadError={uploadError}
                uploadProgress={uploadProgress}
                onUploadFiles={handleUpload}
                onRemove={handleRemoveMedia}
                onAltChange={handleAltChange}
                onMove={handleMoveMedia}
                onSetCover={handleSetCover}
                reorderBusy={mediaReorderBusy}
              />
            </div>

            <div
              ref={(el) => {
                sectionRefs.current.variants = el;
              }}
              className="scroll-mt-24 py-10"
            >
              <StepVariants
                rows={variantRows}
                selectedLengths={selectedLengths}
                density={density}
                bulkPrice={bulkPrice}
                bulkStock={bulkStock}
                skuErrors={skuErrors}
                onSelectedLengths={setSelectedLengths}
                onDensity={setDensity}
                onBulkPrice={setBulkPrice}
                onBulkStock={setBulkStock}
                onCreateRows={createVariantRows}
                onApplyBulk={() => {
                  setVariantRows((rows) =>
                    rows.map((r) => ({
                      ...r,
                      priceNaira: bulkPrice || r.priceNaira,
                      stock: bulkStock || r.stock,
                    })),
                  );
                  markDirty();
                }}
                onRowChange={(key, patch) => {
                  setVariantRows((rows) => {
                    const next = rows.map((r) =>
                      r.key === key ? { ...r, ...patch } : r,
                    );
                    setSkuErrors(validateVariantRows(next));
                    return next;
                  });
                  markDirty();
                }}
                onRemoveRow={(key) => {
                  setVariantRows((rows) => rows.filter((r) => r.key !== key));
                  markDirty();
                }}
                onAddRow={() => {
                  setVariantRows((rows) => [
                    ...rows,
                    {
                      key: randomKey(),
                      sku: "",
                      label: "",
                      length: "",
                      density,
                      priceNaira: "",
                      stock: "0",
                      isDefault: rows.length === 0,
                    },
                  ]);
                  markDirty();
                }}
                onSetDefault={(key) => {
                  setVariantRows((rows) =>
                    rows.map((r) => ({ ...r, isDefault: r.key === key })),
                  );
                  markDirty();
                }}
              />
            </div>

            <div
              ref={(el) => {
                sectionRefs.current.details = el;
              }}
              className="scroll-mt-24 py-10"
            >
              <StepDetails
                careGuide={basics.careGuide}
                deliveryInfo={basics.deliveryInfo}
                collectionSlugs={collectionSlugs}
                collections={collections}
                onCareGuide={(v) => {
                  setBasics((b) => ({ ...b, careGuide: v }));
                  markDirty();
                }}
                onDeliveryInfo={(v) => {
                  setBasics((b) => ({ ...b, deliveryInfo: v }));
                  markDirty();
                }}
                onToggleCollection={(slug) => {
                  setCollectionSlugs((prev) =>
                    prev.includes(slug)
                      ? prev.filter((s) => s !== slug)
                      : [...prev, slug],
                  );
                  markDirty();
                }}
              />
            </div>

            <div
              ref={(el) => {
                sectionRefs.current.waitlist = el;
              }}
              className="scroll-mt-24 py-10"
            >
              <ProductWaitlistPanel
                productId={productId}
                waitlistCount={product.waitlistCount}
                canNotifyWaitlist={product.canNotifyWaitlist}
                onRefresh={onRefresh}
              />
            </div>

            <div
              ref={(el) => {
                sectionRefs.current.publishing = el;
              }}
              className="scroll-mt-24 pt-10"
            >
              <StepPublishing
                status={status}
                isNewSeason={basics.isNewSeason}
                onStatus={(v) => void persistStatus(v)}
                statusBusy={publishBusy}
                onIsNewSeason={(v) => {
                  setBasics((b) => ({ ...b, isNewSeason: v }));
                  markDirty();
                }}
                onDelete={() => setDeleteDialogOpen(true)}
                deleting={deleting}
              />
            </div>
          </div>
        </div>

        <ShopPreviewPanel
          name={basics.name}
          texture={basics.texture}
          colour={basics.colour}
          laceType={basics.laceType}
          coverUrl={coverUrl}
          status={status}
          minPriceKobo={minPriceKobo}
          hasRealVariants={variantRows.some(
            (r) => Number.parseFloat(r.priceNaira) > 0,
          )}
        />
      </div>

      <footer className="sticky bottom-0 z-10 mt-8 border-t border-stone-200 bg-[#faf8f5]/95 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-stone-500">
            {dirty ? "Unsaved changes" : "All changes saved"}
          </p>
          <div className="flex gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push("/admin/catalog")}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="button" onClick={() => void handleSave()} disabled={saving}>
              <SpinnerButtonContent pending={saving} label="Save">
                Save
              </SpinnerButtonContent>
            </Button>
          </div>
        </div>
      </footer>
      <DeleteProductConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!deleting) setDeleteDialogOpen(open);
        }}
        productName={basics.name}
        onConfirm={handleDeleteConfirm}
        confirming={deleting}
      />
    </div>
  );
}

function StatusBadge({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "ok" | "muted";
}) {
  return (
    <li
      className={
        tone === "ok"
          ? "rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
          : "rounded-full border border-stone-200 bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-600"
      }
    >
      {children}
    </li>
  );
}