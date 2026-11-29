"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  createAdminProduct,
  deleteProductMedia,
  updateAdminProduct,
  type AdminProductDetail,
  type CreateProductInput,
} from "@/lib/admin-catalog";
import { revalidateStorefrontCatalog } from "@/lib/revalidate-catalog-client";
import { plainLinkClassName } from "@/lib/plain-link";
import { slugifyProductName } from "@/lib/slugify";
import { EXAMPLE_WIZARD_BASICS } from "./constants";
import { ShopPreviewPanel } from "./shop-preview-panel";
import { ProductStatusField } from "@/components/admin/product-status-field";
import { StepBasics, type BasicsFormState } from "./step-basics";
import { StepPhotos } from "./step-photos";
import { StepReview } from "./step-review";
import { StepVariants, type VariantRow } from "./step-variants";
import { WizardStepper } from "./wizard-stepper";
import {
  productStatusLabel,
  type ProductStatus,
} from "@/lib/product-status";
import {
  productToBasics,
  randomKey,
  validateVariantRows,
  variantsForSave,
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
  initialProduct?: AdminProductDetail;
  initialStep?: number;
};

export function ProductListingWizard({
  initialProduct,
  initialStep = 1,
}: Props) {
  const router = useRouter();
  const [step, setStep] = useState(initialStep);
  const [maxReachable, setMaxReachable] = useState(initialStep);
  const [productId, setProductId] = useState<string | null>(
    initialProduct?.id ?? null,
  );
  const [product, setProduct] = useState<AdminProductDetail | null>(
    initialProduct ?? null,
  );
  const [basics, setBasics] = useState<BasicsFormState>(() =>
    initialProduct
      ? productToBasics(initialProduct)
      : {
          name: "",
          slug: "",
          slugManual: false,
          description: "",
          texture: "wavy",
          colour: "",
          laceType: "13x6",
          careGuide: "",
          deliveryInfo: "",
          isNewSeason: false,
        },
  );
  const [variantRows, setVariantRows] = useState<VariantRow[]>(() =>
    initialProduct ? variantsToRows(initialProduct) : [],
  );
  const [selectedLengths, setSelectedLengths] = useState<string[]>([]);
  const [density, setDensity] = useState("200%");
  const [bulkPrice, setBulkPrice] = useState("");
  const [bulkStock, setBulkStock] = useState("");
  const [status, setStatus] = useState<ProductStatus>(
    initialProduct?.status ??
      (initialProduct?.isPublished ? "published" : "draft"),
  );
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveNote, setSaveNote] = useState<string | null>(null);
  const [skuErrors, setSkuErrors] = useState<Record<string, string>>({});
  const [collectionSlug, setCollectionSlug] = useState(
    initialProduct?.collectionSlugs[0] ?? "",
  );
  const [uploadProgress, setUploadProgress] = useState<UploadProgressItem[]>(
    [],
  );
  const [mediaReorderBusy, setMediaReorderBusy] = useState(false);
  const mediaSyncRef = useRef<ReturnType<typeof createMediaReorderSync> | null>(
    null,
  );

  useEffect(() => {
    if (!productId) {
      mediaSyncRef.current = null;
      return;
    }
    mediaSyncRef.current = createMediaReorderSync(
      productId,
      (next) => setProduct(next),
      setMediaReorderBusy,
    );
  }, [productId]);

  const effectiveSlug = useMemo(() => {
    if (basics.slugManual) return basics.slug.trim();
    return slugifyProductName(basics.name);
  }, [basics.name, basics.slug, basics.slugManual]);

  useEffect(() => {
    if (!basics.slugManual) {
      setBasics((b) => ({ ...b, slug: slugifyProductName(b.name) }));
    }
  }, [basics.name, basics.slugManual]);

  const colourMissing = !basics.colour.trim();
  const slugValid = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(effectiveSlug);
  const nameValid = basics.name.trim().length >= 2;

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const descriptionRequired = status === "coming_soon";
  const descriptionMissing =
    descriptionRequired && !basics.description.trim();

  const step1Blocking =
    colourMissing ||
    !nameValid ||
    !slugValid ||
    !collectionSlug ||
    descriptionMissing;

  const needsPricing = status === "published";

  const coverUrl = product?.media.find((m) => m.kind === "image")?.url ?? null;
  const minPriceKobo = useMemo(() => {
    const prices = variantRows
      .map((r) => Math.round(Number.parseFloat(r.priceNaira) * 100))
      .filter((n) => Number.isFinite(n) && n > 0);
    return prices.length ? Math.min(...prices) : null;
  }, [variantRows]);

  function applyExampleData() {
    setBasics((b) => ({
      ...b,
      ...EXAMPLE_WIZARD_BASICS,
      slug: slugifyProductName(EXAMPLE_WIZARD_BASICS.name),
      slugManual: false,
    }));
  }

  const buildProductPayload = useCallback(
    (variants: CreateProductInput["variants"]): CreateProductInput => ({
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
      collectionSlugs: collectionSlug ? [collectionSlug] : [],
      variants,
    }),
    [basics, collectionSlug, effectiveSlug, status],
  );

  async function persistDraft(
    variants: CreateProductInput["variants"] = [],
  ): Promise<AdminProductDetail> {
    const body = buildProductPayload(variants);
    if (productId) {
      const updated = await updateAdminProduct(productId, body);
      setProduct(updated);
      setVariantRows(variantsToRows(updated));
      return updated;
    }
    const created = await createAdminProduct(body);
    setProductId(created.id);
    setProduct(created);
    setVariantRows(variantsToRows(created));
    return created;
  }

  async function saveDraftQuiet() {
    setBusy(true);
    try {
      await persistDraft(variantsForSave(variantRows, effectiveSlug, status));
      setSaveNote("Draft saved just now");
      toast.success("Draft saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save draft");
    } finally {
      setBusy(false);
    }
  }

  function validateVariants(forStatus: ProductStatus): boolean {
    if (forStatus === "published" && variantRows.length === 0) return false;
    if (variantRows.length === 0) return true;
    const errors = validateVariantRows(variantRows, {
      requirePrice: forStatus === "published",
    });
    setSkuErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function validateStep1(): boolean {
    const next: Record<string, string> = {};
    if (!nameValid) next.name = "Name must be at least 2 characters";
    if (colourMissing) next.colour = "Choose a colour";
    if (!slugValid) next.slug = "Slug must be lowercase letters, numbers, and hyphens";
    if (!collectionSlug) next.collection = "Choose a collection";
    if (descriptionMissing) {
      next.description = "Description is required for coming soon";
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  const photoCount =
    product?.media.filter((m) => m.kind === "image").length ?? 0;

  async function goNext() {
    if (step === 1) {
      if (!validateStep1()) return;
      setBusy(true);
      try {
        await persistDraft(variantsForSave(variantRows, effectiveSlug, status));
        setStep(2);
        setMaxReachable((m) => Math.max(m, 2));
        setSaveNote("Draft saved just now");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not save");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (step === 2) {
      if (status !== "draft" && photoCount === 0) {
        setFieldErrors({ photos: "Add at least one product photo" });
        return;
      }
      setFieldErrors({});
      const nextStep = needsPricing ? 3 : 4;
      setStep(nextStep);
      setMaxReachable((m) => Math.max(m, nextStep));
      if (!variantRows.length && product) {
        setVariantRows(variantsToRows(product));
      }
      return;
    }

    if (step === 3) {
      if (!validateVariants(status)) {
        return;
      }
      setBusy(true);
      try {
        await persistDraft(variantsForSave(variantRows, effectiveSlug, status));
        setStep(4);
        setMaxReachable(4);
        setSaveNote("Draft saved just now");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not save variants");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (step === 4) {
      if (!validateStep1()) {
        setStep(1);
        return;
      }
      if (status !== "draft" && photoCount === 0) {
        setFieldErrors({ photos: "Add at least one product photo" });
        setStep(2);
        return;
      }
      if (!validateVariants(status)) {
        if (needsPricing) setStep(3);
        return;
      }
      setBusy(true);
      try {
        const saved = await persistDraft(
          variantsForSave(variantRows, effectiveSlug, status),
        );
        await revalidateStorefrontCatalog({ slug: saved.slug });
        toast.success(
          status === "draft"
            ? "Product saved as draft"
            : `Product saved — ${productStatusLabel(status)}`,
        );
        router.push("/admin/catalog");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not save");
      } finally {
        setBusy(false);
      }
    }
  }

  function goBack() {
    setStep((s) => {
      if (s === 4 && !needsPricing) return 2;
      return Math.max(1, s - 1);
    });
  }

  function createVariantRows() {
    if (!selectedLengths.length) {
      toast.message("Select at least one length");
      return;
    }
    const slug = effectiveSlug || "product";
    const created: VariantRow[] = selectedLengths.map((length, i) => ({
      key: randomKey(),
      sku: `${slug}-${length.replace(/"/g, "")}-${density.replace("%", "")}`.toLowerCase(),
      label: `${length} · ${density}`,
      length,
      density,
      priceNaira: needsPricing ? bulkPrice || "" : "",
      stock: bulkStock || "0",
      isDefault: i === 0,
    }));
    setVariantRows(created);
  }

  function applyBulk() {
    setVariantRows((rows) =>
      rows.map((r) => ({
        ...r,
        priceNaira: bulkPrice || r.priceNaira,
        stock: bulkStock || r.stock,
      })),
    );
  }

  async function handleUpload(files: FileList) {
    if (!productId) return;
    setUploadError(null);
    setUploading(true);
    setUploadProgress([]);
    const sortBase = product?.media.filter((m) => m.kind === "image").length ?? 0;
    try {
      const latest = await uploadImagesWithProgress(
        productId,
        basics.name.trim(),
        files,
        sortBase,
        setUploadProgress,
      );
      setProduct(latest);
      await revalidateStorefrontCatalog({ slug: effectiveSlug });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      setUploadProgress([]);
    }
  }

  async function handleAltChange(mediaId: string, alt: string) {
    if (!productId) return;
    try {
      const updated = await patchImageAlt(productId, mediaId, alt);
      setProduct(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save alt text");
    }
  }

  function handleMoveMedia(mediaId: string, direction: "up" | "down") {
    if (!productId) return;
    setProduct((prev) => {
      if (!prev) return prev;
      const next = moveImageLocally(prev, mediaId, direction);
      if (!next) return prev;
      void mediaSyncRef.current?.schedule(imageIdsInOrder(next.media));
      return next;
    });
  }

  function handleSetCover(mediaId: string) {
    if (!productId) return;
    setProduct((prev) => {
      if (!prev) return prev;
      const next = setCoverImageLocally(prev, mediaId);
      if (!next) return prev;
      void mediaSyncRef.current?.schedule(imageIdsInOrder(next.media));
      return next;
    });
  }

  async function handleRemoveMedia(mediaId: string) {
    if (!productId) return;
    try {
      const updated = await deleteProductMedia(productId, mediaId);
      setProduct(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove photo");
    }
  }

  const nextLabel =
    step === 1
      ? "Next: Photos"
      : step === 2
        ? needsPricing
          ? "Next: Variants & pricing"
          : "Next: Review"
        : step === 3
          ? "Next: Review & publish"
          : status === "published"
            ? "Publish product"
            : status === "coming_soon"
              ? "Save as coming soon"
              : "Save as draft";

  const footerIssue =
    step === 1 && step1Blocking
      ? "Fix the highlighted fields to continue"
      : step === 3 && needsPricing && variantRows.length === 0
        ? "Add at least one variant"
        : step === 3 && Object.keys(skuErrors).length
          ? `${Object.keys(skuErrors).length} thing to fix before you continue`
          : null;

  return (
    <div className="mx-auto min-w-0 max-w-6xl">
      <nav className="text-sm text-stone-500" aria-label="Breadcrumb">
        <Link href="/admin/catalog" className="hover:text-stone-800">
          Catalog
        </Link>
        <span className="mx-2">/</span>
        <span className="text-stone-800">New product</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <h1 className="font-serif text-3xl text-stone-900">New product</h1>
        <button
          type="button"
          onClick={applyExampleData}
          className="rounded-none border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-stone-600 hover:bg-stone-50"
        >
          Example data
        </button>
      </div>

      <WizardStepper
        step={step}
        maxReachable={maxReachable}
        onGoTo={(s) => {
          if (s <= maxReachable) setStep(s);
        }}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 rounded-none border border-stone-200 bg-white p-6 sm:p-8">
          {step === 1 ? (
            <div className="space-y-8">
              <ProductStatusField
                value={status}
                onChange={setStatus}
              />
              <StepBasics
                values={basics}
                onChange={(patch) => {
                  setBasics((b) => ({ ...b, ...patch }));
                  setFieldErrors((e) => {
                    const next = { ...e };
                    for (const key of Object.keys(patch)) delete next[key];
                    return next;
                  });
                }}
                colourError={colourMissing}
                descriptionError={fieldErrors.description}
                collectionError={fieldErrors.collection}
                nameError={fieldErrors.name}
                slugError={fieldErrors.slug}
                slugPath={`/shop/${effectiveSlug || "…"}`}
                collectionSlug={collectionSlug}
                onCollectionSlug={(slug) => {
                  setCollectionSlug(slug);
                  setFieldErrors((e) => {
                    const next = { ...e };
                    delete next.collection;
                    return next;
                  });
                }}
              />
            </div>
          ) : null}
          {step === 2 ? (
            <div className="space-y-4">
              {fieldErrors.photos ? (
                <p className="text-sm text-red-600" role="alert">
                  {fieldErrors.photos}
                </p>
              ) : null}
              <StepPhotos
                productId={productId}
                productName={basics.name}
                media={product?.media ?? []}
                uploading={uploading}
                uploadError={uploadError}
                uploadProgress={uploadProgress}
                reorderBusy={mediaReorderBusy}
                onUploadFiles={handleUpload}
                onRemove={handleRemoveMedia}
                onAltChange={handleAltChange}
                onMove={handleMoveMedia}
                onSetCover={handleSetCover}
              />
            </div>
          ) : null}
          {step === 3 ? (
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
              onApplyBulk={applyBulk}
              onRowChange={(key, patch) =>
                setVariantRows((rows) => {
                  const next = rows.map((r) =>
                    r.key === key ? { ...r, ...patch } : r,
                  );
                  setSkuErrors(validateVariantRows(next));
                  return next;
                })
              }
              onRemoveRow={(key) =>
                setVariantRows((rows) => rows.filter((r) => r.key !== key))
              }
              onAddRow={() =>
                setVariantRows((rows) => [
                  ...rows,
                  {
                    key: randomKey(),
                    sku: "",
                    label: "",
                    length: "",
                    density: density,
                    priceNaira: "",
                    stock: "0",
                    isDefault: rows.length === 0,
                  },
                ])
              }
              onSetDefault={(key) =>
                setVariantRows((rows) =>
                  rows.map((r) => ({ ...r, isDefault: r.key === key })),
                )
              }
              showPricing={needsPricing}
            />
          ) : null}
          {step === 4 ? (
            <StepReview
              basics={basics}
              mediaCount={
                product?.media.filter((m) => m.kind === "image").length ?? 0
              }
              variants={variantRows}
              status={status}
              onStatus={setStatus}
              onIsNewSeason={(isNewSeason) =>
                setBasics((b) => ({ ...b, isNewSeason }))
              }
              onEditStep={setStep}
            />
          ) : null}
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
          <div className="flex flex-wrap items-center gap-4 text-sm">
            {step > 1 ? (
              <button
                type="button"
                className="text-stone-600 hover:text-stone-900"
                onClick={goBack}
                disabled={busy}
              >
                ← Back
              </button>
            ) : null}
            {footerIssue ? (
              <span className="text-red-600" role="status">
                {footerIssue}
              </span>
            ) : step === 4 ? (
              <span className="text-emerald-700">All required fields are complete</span>
            ) : saveNote ? (
              <span className="text-stone-500">{saveNote}</span>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={plainLinkClassName({
                tone: "default",
                size: "sm",
                className: "font-medium",
              })}
              onClick={() => void saveDraftQuiet()}
              disabled={busy || step1Blocking}
            >
              Save draft
            </button>
            <Button
              type="button"
              onClick={() => void goNext()}
              disabled={busy}
            >
              <SpinnerButtonContent pending={busy} label={nextLabel}>
                {nextLabel} {step < 4 ? "→" : ""}
              </SpinnerButtonContent>
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}