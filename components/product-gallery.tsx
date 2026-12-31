"use client";

import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import Image from "next/image";
import { useCallback, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { ProductLightbox } from "@/components/product-lightbox";
import { cn } from "@/lib/cn";
import { defaultProductImage } from "@/lib/placeholder-media";

export type GalleryItem = {
  id: string;
  url: string;
  alt: string | null;
  kind: string;
};

type Props = {
  items: GalleryItem[];
  productName: string;
  className?: string;
};

const arrow =
  "absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/90 text-stone-900 shadow-sm backdrop-blur-sm hover:bg-white";

export function ProductGallery({ items, productName, className }: Props) {
  const photos = items.filter((m) => m.kind === "image");
  const videos = items.filter((m) => m.kind === "video");
  const slides = photos.length || videos.length
    ? [...photos, ...videos]
    : [{ id: "placeholder", url: defaultProductImage, alt: productName, kind: "image" }];

  const [index, setIndex] = useState(0);
  const [enlarged, setEnlarged] = useState<number | null>(null);
  const slide = slides[index] ?? slides[0];
  const hasMultiple = slides.length > 1;
  const noun = slide.kind === "video" ? "video" : "photo";

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => (i + delta + slides.length) % slides.length);
    },
    [slides.length],
  );

  return (
    <div
      className={cn("relative bg-stone-100", className)}
      role="group"
      aria-roledescription="carousel"
      aria-label={`${videos.length ? "Photos and videos" : "Photos"} of ${productName}`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        {slide.kind === "video" ? (
          <video
            key={slide.id}
            src={slide.url}
            aria-label={slide.alt ?? `Video of ${productName}`}
            className="size-full bg-stone-950 object-contain"
            poster={photos[0]?.url}
            controls
            playsInline
            preload="metadata"
          />
        ) : (
          <>
            <Image
              key={slide.id}
              src={slide.url}
              alt={slide.alt ?? productName}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority={index === 0}
            />
            <button
              type="button"
              className="absolute inset-0 cursor-zoom-in"
              aria-label="View larger photo"
              onClick={() => setEnlarged(Math.min(index, Math.max(photos.length - 1, 0)))}
            />
          </>
        )}
        {hasMultiple ? (
          <>
            <button
              type="button"
              className={cn(arrow, "left-3")}
              aria-label="Previous photo"
              onClick={() => go(-1)}
            >
              <Icon icon={ChevronLeft} className="size-6" />
            </button>
            <button
              type="button"
              className={cn(arrow, "right-3")}
              aria-label="Next photo"
              onClick={() => go(1)}
            >
              <Icon icon={ChevronRight} className="size-6" />
            </button>
            {noun === "photo" ? (
              <p className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 rounded-full bg-stone-950/55 px-3 py-1 text-xs text-white backdrop-blur-sm lg:block">
                {index + 1} / {slides.length}
              </p>
            ) : null}
          </>
        ) : null}
      </div>
      {hasMultiple ? (
        <div className="flex gap-1.5 overflow-x-auto px-4 py-3 lg:px-0">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={
                s.kind === "video"
                  ? `Play video ${i - photos.length + 1}`
                  : `Show photo ${i + 1}`
              }
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "relative h-14 w-11 min-h-11 min-w-11 shrink-0 overflow-hidden border-2 bg-stone-200",
                i === index ? "border-stone-900" : "border-transparent opacity-70",
              )}
            >
              {s.kind === "video" ? (
                <span className="flex size-full items-center justify-center bg-stone-900 text-white">
                  <Icon icon={Play} className="size-5 fill-current" />
                </span>
              ) : (
                <Image
                  src={s.url}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="44px"
                />
              )}
            </button>
          ))}
        </div>
      ) : null}
      <ProductLightbox
        title={productName}
        photos={(photos.length ? photos : slides).map((p) => ({
          id: p.id,
          url: p.url,
          alt: p.alt ?? productName,
        }))}
        index={enlarged}
        onIndex={(i) => {
          setEnlarged(i);
          setIndex(i);
        }}
        onClose={() => setEnlarged(null)}
      />
    </div>
  );
}
