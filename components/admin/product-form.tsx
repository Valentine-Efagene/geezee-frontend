"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import type {
  AdminProductDetail,
  CreateProductInput,
} from "@/lib/admin-catalog";

type Props = {
  initial?: Partial<AdminProductDetail>;
  onSubmit: (data: CreateProductInput & { isPublished?: boolean }) => Promise<void>;
  productId?: string;
  onUploadImage?: (file: File) => Promise<void>;
};

const textures = ["straight", "wavy", "curly"] as const;
const laceTypes = ["13x4", "13x6", "4x4", "5x5", "none"] as const;

export function ProductForm({
  initial,
  onSubmit,
  onUploadImage,
}: Props) {
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [texture, setTexture] = useState<(typeof textures)[number]>(
    (initial?.texture as (typeof textures)[number]) ?? "wavy",
  );
  const [colour, setColour] = useState(initial?.colour ?? "");
  const [laceType, setLaceType] = useState<(typeof laceTypes)[number]>(
    (initial?.laceType as (typeof laceTypes)[number]) ?? "13x6",
  );
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? false);
  const [sku, setSku] = useState(initial?.variants?.[0]?.sku ?? "");
  const [label, setLabel] = useState(initial?.variants?.[0]?.label ?? "Standard");
  const [priceNaira, setPriceNaira] = useState(
    initial?.variants?.[0]?.priceKobo
      ? String(initial.variants[0].priceKobo / 100)
      : "",
  );
  const [stock, setStock] = useState(
    String(initial?.variants?.[0]?.stock ?? 0),
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const priceKobo = Math.round(Number.parseFloat(priceNaira) * 100);
    if (!Number.isFinite(priceKobo) || priceKobo <= 0) {
      setError("Enter a valid price");
      setSaving(false);
      return;
    }
    try {
      await onSubmit({
        slug,
        name,
        description: description || undefined,
        texture,
        colour,
        laceType,
        isPublished,
        variants: [
          {
            sku: sku || `${slug}-1`,
            label,
            priceKobo,
            stock: Number.parseInt(stock, 10) || 0,
            isDefault: true,
          },
        ],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !onUploadImage) return;
    setUploading(true);
    setError(null);
    try {
      await onUploadImage(file);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      <label className="block text-sm">
        <span className="text-stone-600">Name</span>
        <Input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label className="block text-sm">
        <span className="text-stone-600">Slug</span>
        <Input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          required
          pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
        />
      </label>
      <label className="block text-sm">
        <span className="text-stone-600">Description</span>
        <textarea
          className="mt-1 w-full rounded-sm border border-stone-300 px-3 py-2 text-sm"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm">
          <span className="text-stone-600">Texture</span>
          <select
            className="mt-1 w-full rounded-sm border border-stone-300 px-3 py-2 text-sm"
            value={texture}
            onChange={(e) =>
              setTexture(e.target.value as (typeof textures)[number])
            }
          >
            {textures.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-stone-600">Colour</span>
          <Input value={colour} onChange={(e) => setColour(e.target.value)} required />
        </label>
        <label className="block text-sm">
          <span className="text-stone-600">Lace</span>
          <select
            className="mt-1 w-full rounded-sm border border-stone-300 px-3 py-2 text-sm"
            value={laceType}
            onChange={(e) =>
              setLaceType(e.target.value as (typeof laceTypes)[number])
            }
          >
            {laceTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="space-y-3 rounded-lg border border-stone-200 p-4">
        <legend className="text-sm font-medium text-stone-800">Variant</legend>
        <Input
          placeholder="SKU"
          value={sku}
          onChange={(e) => setSku(e.target.value)}
        />
        <Input
          placeholder="Label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <Input
          placeholder="Price (NGN)"
          inputMode="decimal"
          value={priceNaira}
          onChange={(e) => setPriceNaira(e.target.value)}
          required
        />
        <Input
          placeholder="Stock"
          inputMode="numeric"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
        />
      </fieldset>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isPublished}
          onChange={(e) => setIsPublished(e.target.checked)}
        />
        Published on shop
      </label>
      {onUploadImage ? (
        <label className="block text-sm">
          <span className="text-stone-600">Add image</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="mt-1 block w-full text-sm"
            disabled={uploading}
            onChange={onFileChange}
          />
          {uploading ? (
            <span className="mt-2 inline-flex">
              <Spinner size="sm" label="Uploading image" />
            </span>
          ) : null}
        </label>
      ) : null}
      {initial?.media?.length ? (
        <ul className="flex flex-wrap gap-2">
          {initial.media.map((m) => (
            <li key={m.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.url}
                alt={m.alt ?? ""}
                className="h-20 w-20 rounded object-cover"
              />
            </li>
          ))}
        </ul>
      ) : null}
      <Button type="submit" disabled={saving} fullWidth>
        <SpinnerButtonContent pending={saving} label="Saving product">
          Save product
        </SpinnerButtonContent>
      </Button>
    </form>
  );
}