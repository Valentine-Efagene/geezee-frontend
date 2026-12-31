"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { CloseIcon } from "@/components/icons/close-icon";
import { Icon } from "@/components/icons/icon";
import { cn } from "@/lib/cn";
import { useReturnFocus } from "@/lib/use-return-focus";

export type Photo = { id: string; url: string; alt: string };

const control =
  "inline-flex size-11 items-center justify-center text-stone-900 hover:bg-stone-100 disabled:opacity-40";

/** Photos at full size. Tapping one zooms in, and dragging or scrolling moves around it. */
export function ProductLightbox({
  photos,
  index,
  onIndex,
  onClose,
  title,
}: {
  photos: Photo[];
  /** Null while closed. */
  index: number | null;
  onIndex: (index: number) => void;
  onClose: () => void;
  title: string;
}) {
  const returnFocus = useReturnFocus();
  const [zoomed, setZoomed] = useState(false);
  const photo = index === null ? null : photos[index];

  function go(delta: number) {
    if (index === null || photos.length < 2) return;
    setZoomed(false);
    onIndex((index + delta + photos.length) % photos.length);
  }

  return (
    <Dialog.Root
      open={photo != null}
      onOpenChange={(open) => {
        if (open) return;
        setZoomed(false);
        onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Content
          {...returnFocus}
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex h-[100dvh] flex-col bg-white focus:outline-none"
          onKeyDown={(e) => {
            // While zoomed the arrow keys move around the photo.
            if (zoomed) return;
            if (e.key === "ArrowLeft") go(-1);
            if (e.key === "ArrowRight") go(1);
          }}
        >
          <div className="flex items-center justify-between gap-2 border-b border-stone-200 px-2">
            <Dialog.Title className="truncate px-2 text-sm text-stone-700">
              {title}
              {photos.length > 1 ? ` · ${(index ?? 0) + 1} of ${photos.length}` : ""}
            </Dialog.Title>
            <div className="flex shrink-0">
              {photos.length > 1 ? (
                <>
                  <button type="button" className={control} aria-label="Previous photo" onClick={() => go(-1)}>
                    <Icon icon={ChevronLeft} className="size-6" />
                  </button>
                  <button type="button" className={control} aria-label="Next photo" onClick={() => go(1)}>
                    <Icon icon={ChevronRight} className="size-6" />
                  </button>
                </>
              ) : null}
              <button
                type="button"
                className={control}
                aria-label="Zoom in"
                aria-pressed={zoomed}
                onClick={() => setZoomed((z) => !z)}
              >
                <Icon icon={zoomed ? ZoomOut : ZoomIn} className="size-5" />
              </button>
              <Dialog.Close className={control} aria-label="Close photo">
                <CloseIcon />
              </Dialog.Close>
            </div>
          </div>
          {photo ? (
            <div
              key={photo.id}
              className="min-h-0 flex-1 overflow-auto"
              tabIndex={zoomed ? 0 : -1}
              role="group"
              aria-label="Photo"
            >
              <div
                className={cn("relative", zoomed ? "h-[250%] w-[250%]" : "size-full")}
              >
                <Image
                  src={photo.url}
                  alt={photo.alt}
                  fill
                  sizes={zoomed ? "250vw" : "100vw"}
                  className={cn(
                    "object-contain",
                    zoomed ? "cursor-zoom-out" : "cursor-zoom-in",
                  )}
                  onClick={(e) => {
                    const box = e.currentTarget.getBoundingClientRect();
                    const x = (e.clientX - box.left) / box.width;
                    const y = (e.clientY - box.top) / box.height;
                    const pane = e.currentTarget.parentElement!.parentElement!;
                    setZoomed((z) => !z);
                    // Keep what they tapped in the middle.
                    requestAnimationFrame(() =>
                      pane.scrollTo(
                        pane.scrollWidth * x - pane.clientWidth / 2,
                        pane.scrollHeight * y - pane.clientHeight / 2,
                      ),
                    );
                  }}
                />
              </div>
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
