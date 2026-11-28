"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  createAdminProduct,
  deleteProductMedia,
  updateAdminProduct,
  uploadProductImage,
  type AdminProductDetail,
  type CreateProductInput,
} from "@/lib/admin-catalog";
import { slugifyProductName } from "@/lib/slugify";
import { EXAMPLE_WIZARD_BASICS } from "./constants";
import { ShopPreviewPanel } from "./shop-preview-panel";
import { StepBasics, type BasicsFormState } from "./step-basics";
import { StepPhotos } from "./step-photos";
import { StepReview } from "./step-review";
import { StepVariants, type VariantRow } from "./step-variants";
import { WizardStepper } from "./wizard-stepper";

function randomKey() {
  return Math.random().toString(36).slice(2, 10);
}

function productToBasics(p: AdminProductDetail): BasicsFormState {
  return {
    name: p.name,
    slug: p.slug,
    slugManual: true,
    description: p.description ?? "",
    texture: p.texture as BasicsFormState["texture"],
    colour: p.colour,
    laceType: p.laceType as BasicsFormState["laceType"],
    careGuide: p.careGuide ?? "",
    deliveryInfo: p.deliveryInfo ?? "",
    isNewSeason: p.isNewSeason,
  };
}

function variantsToRows(p: AdminProductDetail): VariantRow[] {
  return p.variants.map((v) => ({
    key: v.id,
    sku: v.sku,
    label: v.label,
    length: v.length ?? "",
    density: v.density ?? "",
    priceNaira: String(v.priceKobo / 100),
    stock: String(v.stock),
    isDefault: v.isDefault,
  }));
}

function placeholderVariant(slug: string): CreateProductInput["variants"] {
  return [
    {
      sku: `${slug}-draft`,
      label: "Draft",
      priceKobo: 100,
      stock: 0,
      isDefault: true,
    },
  ];
}

function rowsToVariants(rows: VariantRow[]): CreateProductInput["variants"] {
  return rows.map((r) => {
    const priceKobo = Math.round(Number.parseFloat(r.priceNaira) * 100);
    if (!Number.isFinite(priceKobo) || priceKobo <= 0) {
      throw new Error(`Invalid price for ${r.label || r.sku}`);
    }
    return {
      sku: r.sku.trim(),
      label: r.label.trim() || r.sku.trim(),
      length: r.length || undefined,
      density: r.density || undefined,
      priceKobo,
      stock: Number.parseInt(r.stock, 10) || 0,
      isDefault: r.isDefault,
    };
  });
}

type Props = {
  mode: "create" | "edit";
  productId?: string;
  initialProduct?: AdminProductDetail;
  initialStep?: number;
};

export function ProductListingWizard({
  mode,
  productId: initialProductId,
  initialProduct,
  initialStep = 1,
}: Props) {
  const router = useRouter();
  const [step, setStep] = useState(initialStep);
  const [maxReachable, setMaxReachable] = useState(initialStep);
  const [productId, setProductId] = useState<string | null>(
    initialProductId ?? initialProduct?.id ?? null,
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
  const [isPublished, setIsPublished] = useState(
    initialProduct?.isPublished ?? false,
  );
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveNote, setSaveNote] = useState<string | null>(null);
  const [skuErrors, setSkuErrors] = useState<Record<string, string>>({});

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

  const step1Issues =
    (colourMissing ? 1 : 0) +
    (!nameValid ? 1 : 0) +
    (!slugValid ? 1 : 0);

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
      isPublished,
      variants,
    }),
    [basics, effectiveSlug, isPublished],
  );

  async function persistDraft(
    variants = placeholderVariant(effectiveSlug),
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
    if (mode === "create") {
      router.replace(`/admin/catalog/${created.id}/edit`);
    }
    return created;
  }

  async function saveDraftQuiet() {
    setBusy(true);
    try {
      const variants =
        variantRows.length > 0
          ? rowsToVariants(variantRows)
          : placeholderVariant(effectiveSlug);
      await persistDraft(variants);
      setSaveNote("Draft saved just now");
      toast.success("Draft saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save draft");
    } finally {
      setBusy(false);
    }
  }

  function validateVariants(): boolean {
    const errors: Record<string, string> = {};
    const seen = new Map<string, string>();
    for (const row of variantRows) {
      if (!row.sku.trim()) {
        errors[row.key] = "SKU is required";
        continue;
      }
      const other = seen.get(row.sku.trim().toLowerCase());
      if (other) {
        errors[row.key] =
          "This SKU is already used by another variant. Each SKU must be unique.";
      } else {
        seen.set(row.sku.trim().toLowerCase(), row.key);
      }
      const price = Number.parseFloat(row.priceNaira);
      if (!Number.isFinite(price) || price <= 0) {
        errors[row.key] = "Enter a valid price";
      }
    }
    setSkuErrors(errors);
    return Object.keys(errors).length === 0 && variantRows.length > 0;
  }

  async function goNext() {
    if (step === 1) {
      if (step1Issues > 0) return;
      setBusy(true);
      try {
        await persistDraft(
          variantRows.length
            ? rowsToVariants(variantRows)
            : placeholderVariant(effectiveSlug),
        );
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
      setStep(3);
      setMaxReachable((m) => Math.max(m, 3));
      if (!variantRows.length && product) {
        setVariantRows(variantsToRows(product));
      }
      return;
    }

    if (step === 3) {
      if (!validateVariants()) return;
      setBusy(true);
      try {
        await persistDraft(rowsToVariants(variantRows));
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
      setBusy(true);
      try {
        await persistDraft(rowsToVariants(variantRows));
        toast.success(isPublished ? "Product published" : "Product saved");
        router.push("/admin/catalog");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not publish");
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
    const slug = effectiveSlug || "product";
    const created: VariantRow[] = selectedLengths.map((length, i) => ({
      key: randomKey(),
      sku: `${slug}-${length.replace(/"/g, "")}-${density.replace("%", "")}`.toLowerCase(),
      label: `${length} · ${density}`,
      length,
      density,
      priceNaira: bulkPrice || "",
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
    const sortBase = product?.media.length ?? 0;
    try {
      let latest = product;
      for (let i = 0; i < files.length; i++) {
        const file = files[i]!;
        const contentType = file.type;
        if (!["image/jpeg", "image/png", "image/webp"].includes(contentType)) {
          setUploadError(`${file.name}: only JPG, PNG or WebP files can be uploaded.`);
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
      if (latest) setProduct(latest);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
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
        ? "Next: Variants & pricing"
        : step === 3
          ? "Next: Review & publish"
          : isPublished
            ? "Publish product"
            : "Save as draft";

  const footerIssue =
    step === 1 && step1Issues > 0
      ? `${step1Issues} thing${step1Issues === 1 ? "" : "s"} to fix before you continue`
      : step === 3 && variantRows.length === 0
        ? "Add at least one variant"
        : step === 3 && Object.keys(skuErrors).length
          ? `${Object.keys(skuErrors).length} thing to fix before you continue`
          : null;

  return (
    <div className="mx-auto max-w-6xl">
      <nav className="text-sm text-stone-500" aria-label="Breadcrumb">
        <Link href="/admin/catalog" className="hover:text-stone-800">
          Catalog
        </Link>
        <span className="mx-2">/</span>
        <span className="text-stone-800">
          {mode === "create" ? "New product" : "Edit product"}
        </span>
      </nav>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <h1 className="font-serif text-3xl text-stone-900">
          {mode === "create" ? "New product" : "Edit product"}
        </h1>
        <button
          type="button"
          onClick={applyExampleData}
          className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-stone-600 hover:bg-stone-50"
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
        <div className="min-w-0 rounded-sm border border-stone-200 bg-white p-6 sm:p-8">
          {step === 1 ? (
            <StepBasics
              values={basics}
              onChange={(patch) => setBasics((b) => ({ ...b, ...patch }))}
              colourError={colourMissing && basics.name.length > 0}
              slugPath={`/shop/${effectiveSlug || "…"}`}
            />
          ) : null}
          {step === 2 ? (
            <StepPhotos
              productId={productId}
              media={product?.media ?? []}
              uploading={uploading}
              uploadError={uploadError}
              onUploadFiles={handleUpload}
              onRemove={handleRemoveMedia}
            />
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
                setVariantRows((rows) =>
                  rows.map((r) => (r.key === key ? { ...r, ...patch } : r)),
                )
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
            />
          ) : null}
          {step === 4 ? (
            <StepReview
              basics={basics}
              mediaCount={
                product?.media.filter((m) => m.kind === "image").length ?? 0
              }
              variants={variantRows}
              isPublished={isPublished}
              onIsPublished={setIsPublished}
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
          isDraft={!isPublished}
          minPriceKobo={minPriceKobo}
        />
      </div>

      <footer className="sticky bottom-0 z-10 -mx-4 mt-8 border-t border-stone-200 bg-[#faf8f5]/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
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
              className="text-sm font-medium text-stone-700 underline underline-offset-2"
              onClick={() => void saveDraftQuiet()}
              disabled={busy || step1Issues > 0}
            >
              Save draft
            </button>
            <Button
              type="button"
              onClick={() => void goNext()}
              disabled={
                busy ||
                (step === 1 && step1Issues > 0) ||
                (step === 3 && variantRows.length === 0)
              }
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