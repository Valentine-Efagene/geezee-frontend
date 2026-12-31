"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AdminField } from "@/components/admin/admin-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { uploadPicture } from "@/lib/admin-catalog";
import { saveContent } from "@/lib/admin-content";
import { focusFirstError } from "@/lib/focus-first-error";
import { textureSpotlights } from "@/lib/home-fallback";
import { plainLinkClassName } from "@/lib/plain-link";
import { revalidateStorefrontSettings } from "@/lib/revalidate-catalog-client";
import type { TextureTile } from "@/lib/shop-pages";

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function TextureTilesForm({ initial }: { initial: TextureTile[] }) {
  const [tiles, setTiles] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function patch(texture: string, change: Partial<TextureTile>) {
    setTiles((all) => all.map((t) => (t.texture === texture ? { ...t, ...change } : t)));
  }

  async function choosePicture(texture: string, file: File | undefined) {
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type) || file.size > 8 * 1024 * 1024) {
      toast.error("Use a JPG, PNG or WebP picture up to 8 MB");
      return;
    }
    setUploading(texture);
    try {
      patch(texture, { imageUrl: await uploadPicture(file) });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  }

  async function save() {
    const missing = Object.fromEntries(
      tiles.filter((t) => !t.alt.trim()).map((t) => [t.texture, "Say what the picture shows"]),
    );
    setErrors(missing);
    if (Object.keys(missing).length) {
      focusFirstError(missing, "tile-alt-");
      return;
    }
    setSaving(true);
    try {
      setTiles((await saveContent({ textureTiles: tiles })).textureTiles);
      await revalidateStorefrontSettings();
      toast.success("Texture tiles saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save the tiles");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      {tiles.map((tile) => {
        const standard = textureSpotlights.find((t) => t.texture === tile.texture)!;
        return (
          <section
            key={tile.texture}
            aria-label={standard.label}
            className="grid gap-4 border border-stone-200 bg-white p-4 sm:grid-cols-[10rem_minmax(0,1fr)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={tile.imageUrl ?? standard.image}
              alt={tile.alt}
              className="aspect-[4/5] w-40 bg-stone-100 object-cover"
            />
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-stone-900">{standard.label}</h2>
              <AdminField
                id={`tile-picture-${tile.texture}`}
                label="New picture"
                hint={uploading === tile.texture ? "Uploading…" : "JPG, PNG or WebP, up to 8 MB. Tall pictures fit best."}
              >
                <input
                  type="file"
                  accept={PHOTO_TYPES.join(",")}
                  disabled={uploading !== null || saving}
                  className="block w-full text-sm"
                  onChange={(e) => void choosePicture(tile.texture, e.target.files?.[0])}
                />
              </AdminField>
              {tile.imageUrl ? (
                <button
                  type="button"
                  className={plainLinkClassName({ tone: "muted", size: "xs" })}
                  onClick={() => patch(tile.texture, { imageUrl: null })}
                >
                  Use the standard picture
                </button>
              ) : null}
              <AdminField
                id={`tile-alt-${tile.texture}`}
                label="What the picture shows"
                hint="Read out to shoppers who cannot see it."
                error={errors[tile.texture]}
              >
                <Input
                  maxLength={200}
                  value={tile.alt}
                  onChange={(e) => patch(tile.texture, { alt: e.target.value })}
                />
              </AdminField>
              <AdminField id={`tile-description-${tile.texture}`} label="Description">
                <Input
                  maxLength={200}
                  value={tile.description}
                  onChange={(e) => patch(tile.texture, { description: e.target.value })}
                />
              </AdminField>
            </div>
          </section>
        );
      })}
      <Button type="submit" disabled={saving || uploading !== null}>
        <SpinnerButtonContent pending={saving} label="Save tiles">
          Save tiles
        </SpinnerButtonContent>
      </Button>
    </form>
  );
}
