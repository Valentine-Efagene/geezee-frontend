"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { AdminProductDetail } from "@/lib/admin-catalog";
import { plainLinkClassName } from "@/lib/plain-link";

export type UploadProgressItem = {
  id: string;
  name: string;
  percent: number;
};

type Props = {
  productId: string | null;
  productName: string;
  media: AdminProductDetail["media"];
  uploading: boolean;
  uploadError: string | null;
  uploadProgress?: UploadProgressItem[];
  onUploadFiles: (files: FileList) => Promise<void>;
  onRemove: (mediaId: string) => Promise<void>;
  onAltChange: (mediaId: string, alt: string) => Promise<void>;
  /** The colours the product comes in. With one, there is nothing to choose. */
  colours: string[];
  onColourChange: (mediaId: string, colour: string | null) => Promise<void>;
  onMove: (mediaId: string, direction: "up" | "down") => void | Promise<void>;
  onSetCover: (mediaId: string) => void | Promise<void>;
  reorderBusy?: boolean;
};

const ALL_COLOURS = "*";
const ACCEPT = "image/jpeg,image/png,image/webp,video/mp4,video/webm";

export function StepPhotos({
  productId,
  productName,
  media,
  uploading,
  uploadError,
  uploadProgress = [],
  onUploadFiles,
  onRemove,
  onAltChange,
  colours,
  onColourChange,
  onMove,
  onSetCover,
  reorderBusy = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [altDraft, setAltDraft] = useState<Record<string, string>>({});

  const images = media.filter((m) => m.kind === "image");
  const videos = media.filter((m) => m.kind === "video");
  const coverId = images[0]?.id;

  function pickFiles() {
    inputRef.current?.click();
  }

  async function handleFiles(files: FileList | null) {
    if (!files?.length || !productId) return;
    await onUploadFiles(files);
  }

  function displayAlt(m: (typeof images)[0], index: number) {
    if (altDraft[m.id] !== undefined) return altDraft[m.id]!;
    if (m.alt?.trim()) return m.alt;
    const base = productName.trim() || "Product";
    return `${base} — photo ${index + 1}`;
  }

  async function commitAlt(mediaId: string, index: number, value: string) {
    const trimmed = value.trim();
    const fallback = `${productName.trim() || "Product"} — photo ${index + 1}`;
    const next = trimmed || fallback;
    await onAltChange(mediaId, next);
    setAltDraft((d) => {
      const copy = { ...d };
      delete copy[mediaId];
      return copy;
    });
  }

  function colourField(m: (typeof media)[number], name: string) {
    if (colours.length < 2) return null;
    return (
      <label className="block text-xs text-stone-600">
        Colour
        <Select
          value={m.colour && colours.includes(m.colour) ? m.colour : ALL_COLOURS}
          onValueChange={(v) => void onColourChange(m.id, v === ALL_COLOURS ? null : v)}
        >
          <SelectTrigger className="mt-1 w-full" aria-label={`Colour of ${name}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_COLOURS}>All colours</SelectItem>
            {colours.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
    );
  }

  return (
    <section className="space-y-6">
      <header>
        <h2 className="font-serif text-xl text-stone-900">Photos</h2>
        <p className="mt-2 text-sm text-stone-600">
          JPG, PNG or WebP up to 8 MB, and MP4 or WebM videos up to 50 MB. The
          first photo is the cover shown in the shop grid.
          {colours.length > 1
            ? " Choose the colour each one shows, so shoppers see the right photos."
            : null}
        </p>
        {!productId ? (
          <p className="mt-3 rounded-none border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Complete step 1 first — we save a draft when you continue so you can
            upload photos.
          </p>
        ) : null}
      </header>

      <div
        className={`rounded-none border border-dashed px-6 py-10 text-center transition-colors ${
          dragOver ? "border-stone-400 bg-stone-50" : "border-stone-300 bg-white"
        }`}
        onDragOver={(e: React.DragEvent) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e: React.DragEvent) => {
          e.preventDefault();
          setDragOver(false);
          void handleFiles(e.dataTransfer.files);
        }}
      >
        <p className="text-sm text-stone-600">
          Drop photos or videos here or{" "}
          <button
            type="button"
            className={plainLinkClassName({ tone: "emphasis", size: "md" })}
            onClick={pickFiles}
            disabled={!productId || uploading}
          >
            choose files
          </button>{" "}
          from your computer.
        </p>
        <input
          ref={inputRef}
          type="file"
          aria-label="Choose photos"
          accept={ACCEPT}
          multiple
          className="sr-only"
          disabled={!productId || uploading}
          onChange={(e) => void handleFiles(e.target.files)}
        />
      </div>

      {uploadProgress.length ? (
        <ul className="space-y-2 text-sm text-stone-600">
          {uploadProgress.map((item) => (
            <li key={item.id} className="flex items-center gap-3">
              <span className="min-w-0 flex-1 truncate">{item.name}</span>
              <span className="text-xs tabular-nums text-stone-500">
                {item.percent}%
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {uploadError ? (
        <p className="text-sm text-red-700" role="alert">
          {uploadError}
        </p>
      ) : null}

      {images.length ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {images.map((m, index) => (
            <li
              key={m.id}
              className="overflow-hidden rounded-none border border-stone-200 bg-white"
            >
              <p className="relative aspect-[4/3] bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.url}
                  alt={displayAlt(m, index)}
                  className="h-full w-full object-cover"
                />
                {m.id === coverId ? (
                  <span className="absolute left-2 top-2 bg-stone-900 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
                    Cover
                  </span>
                ) : null}
              </p>
              <div className="space-y-2 p-3">
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={index === 0 || reorderBusy}
                    onClick={() => void onMove(m.id, "up")}
                  >
                    Up
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={index === images.length - 1 || reorderBusy}
                    onClick={() => void onMove(m.id, "down")}
                  >
                    Down
                  </Button>
                  {m.id !== coverId ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={reorderBusy}
                      onClick={() => void onSetCover(m.id)}
                    >
                      Set as cover
                    </Button>
                  ) : null}
                </div>
                <Textarea
                  className="min-h-[64px] md:text-xs"
                  aria-label={`Photo ${index + 1} description`}
                  placeholder="Describe this photo for shoppers who cannot see it"
                  value={displayAlt(m, index)}
                  onChange={(e) =>
                    setAltDraft((d) => ({ ...d, [m.id]: e.target.value }))
                  }
                  onBlur={(e) => void commitAlt(m.id, index, e.target.value)}
                />
                {colourField(m, `photo ${index + 1}`)}
                <button
                  type="button"
                  className={plainLinkClassName({ tone: "muted", size: "xs" })}
                  onClick={() => void onRemove(m.id)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {videos.length ? (
        <ul className="grid gap-4 sm:grid-cols-2" aria-label="Videos">
          {videos.map((m, index) => (
            <li key={m.id} className="border border-stone-200 bg-white">
              <video
                src={m.url}
                aria-label={m.alt ?? `Video ${index + 1}`}
                className="aspect-[4/3] w-full bg-stone-950 object-contain"
                controls
                playsInline
                preload="metadata"
              />
              <div className="space-y-2 p-3">
                {colourField(m, `video ${index + 1}`)}
                <button
                  type="button"
                  className={plainLinkClassName({ tone: "muted", size: "xs" })}
                  aria-label={`Remove video ${index + 1}`}
                  onClick={() => void onRemove(m.id)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}