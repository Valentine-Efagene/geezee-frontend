"use client";

import { useRef, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import type { AdminProductDetail } from "@/lib/admin-catalog";
import { plainLinkClassName } from "@/lib/plain-link";

type Props = {
  productId: string | null;
  media: AdminProductDetail["media"];
  uploading: boolean;
  uploadError: string | null;
  onUploadFiles: (files: FileList) => Promise<void>;
  onRemove: (mediaId: string) => Promise<void>;
};

const ACCEPT = "image/jpeg,image/png,image/webp";

export function StepPhotos({
  productId,
  media,
  uploading,
  uploadError,
  onUploadFiles,
  onRemove,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const images = media.filter((m) => m.kind === "image");
  const coverId = images[0]?.id;

  function pickFiles() {
    inputRef.current?.click();
  }

  async function handleFiles(files: FileList | null) {
    if (!files?.length || !productId) return;
    await onUploadFiles(files);
  }

  return (
    <section className="space-y-6">
      <header>
        <h2 className="font-serif text-xl text-stone-900">Photos</h2>
        <p className="mt-2 text-sm text-stone-600">
          JPG, PNG or WebP, up to 8 MB each. The first photo is the cover shown
          in the shop grid.
        </p>
        {!productId ? (
          <p className="mt-3 rounded-sm border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Complete step 1 first — we save a draft when you continue so you can
            upload photos.
          </p>
        ) : null}
      </header>

      <div
        className={`rounded-sm border border-dashed px-6 py-10 text-center transition-colors ${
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
          Drop photos here or{" "}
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
          accept={ACCEPT}
          multiple
          className="sr-only"
          disabled={!productId || uploading}
          onChange={(e) => void handleFiles(e.target.files)}
        />
      </div>

      {uploadError ? (
        <p className="text-sm text-red-600" role="alert">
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
                  alt={m.alt ?? ""}
                  className="h-full w-full object-cover"
                />
                {m.id === coverId ? (
                  <span className="absolute left-2 top-2 bg-stone-900 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
                    Cover
                  </span>
                ) : null}
                {index > 0 ? (
                  <span className="absolute right-2 top-2 rounded bg-white/90 px-1.5 text-xs text-stone-600">
                    {index + 1}
                  </span>
                ) : null}
              </p>
              <div className="space-y-2 p-3">
                <Textarea
                  className="min-h-[64px] text-xs"
                  placeholder="Describe this photo for accessibility"
                  defaultValue={m.alt ?? ""}
                  readOnly
                  title="Alt text editing will sync with media updates soon"
                />
                {!m.alt?.trim() ? (
                  <p className="text-xs text-amber-800">
                    Alt text helps shoppers using screen readers.
                  </p>
                ) : null}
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
    </section>
  );
}