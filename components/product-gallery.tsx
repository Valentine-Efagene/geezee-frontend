"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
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

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={cn(direction === "left" && "rotate-180")}
    >
      <path
        d="M9 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProductGallery({ items, productName, className }: Props) {
  const slides =
    items.filter((m) => m.kind === "image").length > 0
      ? items.filter((m) => m.kind === "image")
      : items.length > 0
        ? items
        : [{ id: "placeholder", url: defaultProductImage, alt: productName, kind: "image" }];

  const [index, setIndex] = useState(0);
  const slide = slides[index] ?? slides[0];
  const hasMultiple = slides.length > 1;

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => (i + delta + slides.length) % slides.length);
    },
    [slides.length],
  );

  return (
    <div
      className={cn("relative bg-stone-100", className)}
      aria-roledescription="carousel"
      aria-label={`Photos of ${productName}`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        <Image
          key={slide.id}
          src={slide.url}
          alt={slide.alt ?? productName}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority={index === 0}
        />
        {hasMultiple ? (
          <>
            <button
              type="button"
              className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/40 bg-white/90 p-2 text-stone-900 shadow-sm backdrop-blur-sm hover:bg-white lg:flex"
              aria-label="Previous photo"
              onClick={() => go(-1)}
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/40 bg-white/90 p-2 text-stone-900 shadow-sm backdrop-blur-sm hover:bg-white"
              aria-label="Next photo"
              onClick={() => go(1)}
            >
              <Chevron direction="right" />
            </button>
            <p className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 rounded-full bg-stone-950/55 px-3 py-1 text-xs text-white backdrop-blur-sm lg:block">
              {index + 1} / {slides.length}
            </p>
          </>
        ) : null}
      </div>
      {hasMultiple ? (
        <div className="flex gap-1.5 overflow-x-auto px-4 py-3 lg:px-0">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "relative h-14 w-11 shrink-0 overflow-hidden rounded-sm border-2 bg-stone-200",
                i === index ? "border-stone-900" : "border-transparent opacity-70",
              )}
            >
              <Image
                src={s.url}
                alt=""
                fill
                className="object-cover"
                sizes="44px"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}