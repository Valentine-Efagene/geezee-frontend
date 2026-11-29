"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  deleteAdminProduct,
  deleteProductMedia,
  listAdminCollections,
  updateAdminProduct,
  uploadProductImage,
  type AdminProductDetail,
  type CreateProductInput,
} from "@/lib/admin-catalog";
import { EditSectionNav } from "./edit-section-nav";
import { ShopPreviewPanel } from "./shop-preview-panel";
import { StepBasics } from "./step-basics";
import { StepDetails } from "./step-details";
import { StepPhotos } from "./step-photos";
import { StepPublishing } from "./step-publishing";
import { StepVariants } from "./step-variants";
import {
  productToBasics,
  randomKey,
  rowsToVariants,
  validateVariantRows,
  variantsToRows,
} from "./shared";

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
  const [isPublished, setIsPublished] = useState(initialProduct.isPublished);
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

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    setProduct(initialProduct);
    setBasics(productToBasics(initialProduct));
    setVariantRows(variantsToRows(initialProduct));
    setCollectionSlugs(initialProduct.collectionSlugs);
    setIsPublished(initialProduct.isPublished);
  }, [initialProduct]);

  useEffect(() => {
    listAdminCollections()
      .then(setCollections)
      .catch(() => undefined);
  }, []);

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
      isPublished,
      collectionSlugs,
      variants: rowsToVariants(variantRows),
    };
  }, [basics, collectionSlugs, effectiveSlug, isPublished, variantRows]);

  async function handleSave() {
    if (!basics.name.trim() || !basics.colour.trim() || !variantRows.length) {
      toast.error("Fix required fields in Basics and Variants");
      return;
    }
    const errors = validateVariantRows(variantRows);
    setSkuErrors(errors);
    if (Object.keys(errors).length) {
      toast.error("Fix variant errors before saving");
      scrollToSection("variants");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateAdminProduct(productId, buildPayload());
      setProduct(updated);
      setVariantRows(variantsToRows(updated));
      setDirty(false);
      toast.success("Product saved");
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(files: FileList) {
    setUploadError(null);
    setUploading(true);
    const sortBase = product.media.length;
    try {
      let latest = product;
      for (let i = 0; i < files.length; i++) {
        const file = files[i]!;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          setUploadError(
            `${file.name}: only JPG, PNG or WebP files can be uploaded.`,
          );
          continue;
        }
        if (file.size > 8 * 1024 * 1024) {
          setUploadError(`${file.name}: max size is 8 MB.`);
          continue;
        }
        latest = await uploadProductImage(productId, file, {
          sortOrder: sortBase + i,
        });
      }
      setProduct(latest);
      markDirty();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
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
      await deleteAdminProduct(productId);
      toast.success("Product deleted");
      setDeleteDialogOpen(false);
      router.push("/admin/catalog");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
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
            <StatusBadge tone={isPublished ? "ok" : "muted"}>
              {isPublished ? "Published" : "Draft"}
            </StatusBadge>
            {isPublished ? (
              <StatusBadge tone="ok">Available in store</StatusBadge>
            ) : null}
          </ul>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-stone-600">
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
          <li>
            <button
              type="button"
              className="cursor-not-allowed text-stone-400"
              title="Coming soon"
            >
              Duplicate product
            </button>
          </li>
          <li>
            <button
              type="button"
              className="hover:text-stone-900"
              onClick={() => {
                setIsPublished(false);
                markDirty();
              }}
            >
              Unpublish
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
                media={product.media}
                uploading={uploading}
                uploadError={uploadError}
                onUploadFiles={handleUpload}
                onRemove={handleRemoveMedia}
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
                  setVariantRows((rows) =>
                    rows.map((r) => (r.key === key ? { ...r, ...patch } : r)),
                  );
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
                sectionRefs.current.publishing = el;
              }}
              className="scroll-mt-24 pt-10"
            >
              <StepPublishing
                isPublished={isPublished}
                isNewSeason={basics.isNewSeason}
                onIsPublished={(v) => {
                  setIsPublished(v);
                  markDirty();
                }}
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
          isDraft={!isPublished}
          minPriceKobo={minPriceKobo}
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
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!deleting) setDeleteDialogOpen(open);
        }}
        title={`Delete “${basics.name}”?`}
        description="This permanently removes the product and cannot be undone."
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        confirming={deleting}
        destructive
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