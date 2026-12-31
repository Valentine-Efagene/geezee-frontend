"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  createAdminProduct,
  deleteProductMedia,
  patchProductMedia,
  updateAdminProduct,
  type AdminProductDetail,
  type CreateProductInput,
} from "@/lib/admin-catalog";
import { rowColours } from "@/lib/colours";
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
  newVariantRows,
  randomKey,
  showsPricing,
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
  const [newColour, setNewColour] = useState("");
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
    (saveAs: ProductStatus): CreateProductInput => ({
      slug: effectiveSlug,
      name: basics.name.trim(),
      // Sent even when empty: going back to clear a field must be saved too.
      description: basics.description.trim(),
      careGuide: basics.careGuide.trim(),
      deliveryInfo: basics.deliveryInfo.trim(),
      texture: basics.texture,
      colour: basics.colour.trim(),
      laceType: basics.laceType,
      isNewSeason: basics.isNewSeason,
      status: saveAs,
      collectionSlugs: collectionSlug ? [collectionSlug] : [],
      variants: variantsForSave(variantRows, saveAs, basics.colour, product?.colour),
    }),
    [basics, collectionSlug, effectiveSlug, product?.colour, variantRows],
  );

  /** Stays a draft until the last step: the API only publishes products that have priced variants. */
  async function persist(
    saveAs: ProductStatus = "draft",
  ): Promise<AdminProductDetail> {
    const body = buildProductPayload(saveAs);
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
      await persist();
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
    const errors = validateVariantRows(variantRows, forStatus);
    setSkuErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function validateStep1(): boolean {
    const next: Record<string, string> = {};
    if (!nameValid) next.name = "Name must be at least 2 characters";
    if (colourMissing) next.colour = "Choose a colour";
    if (!slugValid) next.slug = "Use only small letters, numbers and hyphens";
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
        await persist();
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
      setStep(3);
      setMaxReachable((m) => Math.max(m, 3));
      if (!variantRows.length && product) {
        setVariantRows(variantsToRows(product));
      }
      return;
    }

    if (step === 3) {
      if (status !== "coming_soon" && variantRows.length === 0) {
        toast.error("Add at least one variant");
        return;
      }
      if (!validateVariants(status)) {
        return;
      }
      setBusy(true);
      try {
        await persist();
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
        toast.error("Fix the variants before saving");
        setStep(3);
        return;
      }
      setBusy(true);
      try {
        const saved = await persist(status);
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
    setStep((s) => Math.max(1, s - 1));
  }

  function createVariantRows() {
    if (!selectedLengths.length) {
      toast.message("Select at least one length");
      return;
    }
    const created = newVariantRows({
      slug: effectiveSlug,
      lengths: selectedLengths,
      density,
      colour: newColour,
      mainColour: basics.colour,
      price: showsPricing(variantRows, status) ? bulkPrice : "",
      stock: bulkStock,
    });
    // Creating a colour again replaces its rows and leaves the others.
    const kept = variantRows.filter(
      (r) => r.colour.trim().toLowerCase() !== created[0]!.colour.toLowerCase(),
    );
    if (!kept.some((r) => r.isDefault)) created[0]!.isDefault = true;
    setVariantRows([...kept, ...created]);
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

  async function handleColourChange(mediaId: string, colour: string | null) {
    if (!productId) return;
    try {
      setProduct(await patchProductMedia(productId, mediaId, { colour }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save the colour");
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
        ? showsPricing(variantRows, status)
          ? "Next: Variants & pricing"
          : "Next: Variants"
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
      : step === 3 && status !== "coming_soon" && variantRows.length === 0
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
                slugPath={`/products/${effectiveSlug || "…"}`}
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
                <p className="text-sm text-red-700" role="alert">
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
                colours={rowColours(basics.colour, variantRows)}
                onColourChange={handleColourChange}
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
              mainColour={basics.colour.trim()}
              colour={newColour}
              onColour={setNewColour}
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
                  setSkuErrors(validateVariantRows(next, status));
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
                    colour: "",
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
              showPricing={showsPricing(variantRows, status)}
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
          colour={rowColours(basics.colour, variantRows).join(", ")}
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
                className="inline-flex min-h-11 items-center gap-1 text-stone-600 hover:text-stone-900"
                onClick={goBack}
                disabled={busy}
              >
                <Icon icon={ChevronLeft} className="size-4" />
                Back
              </button>
            ) : null}
            {footerIssue ? (
              <span className="text-red-700" role="status">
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
                <span className="inline-flex items-center gap-1">
                  {nextLabel}
                  {step < 4 ? <Icon icon={ChevronRight} className="size-4" /> : null}
                </span>
              </SpinnerButtonContent>
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}