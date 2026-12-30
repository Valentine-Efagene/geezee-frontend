"use client";

import Image from "next/image";
import { useState } from "react";
import { ProductLightbox } from "@/components/product-lightbox";

/** A customer's photos. Tapping one opens it full size. */
export function ReviewPhotos({ urls, title }: { urls: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!urls.length) return null;
  const photos = urls.map((url, i) => ({
    id: url,
    url,
    alt: `${title}, photo ${i + 1}`,
  }));
  return (
    <>
      <ul className="mt-3 flex flex-wrap gap-2">
        {photos.map((photo, i) => (
          <li key={photo.id}>
            <button
              type="button"
              className="relative block size-20 overflow-hidden bg-stone-100"
              aria-label={`View ${photo.alt}`}
              onClick={() => setOpen(i)}
            >
              <Image src={photo.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>
      <ProductLightbox
        title={title}
        photos={photos}
        index={open}
        onIndex={setOpen}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
