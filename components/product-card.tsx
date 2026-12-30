"use client";

import Image from "next/image";
import Link from "next/link";
import { DisplayPrice } from "@/components/display-price";
import { PlainLink } from "@/components/ui/plain-link";
import type { ProductListItem } from "@/lib/catalog";
import { primaryCollectionEyebrow } from "@/lib/collection-label";
import { defaultProductImage } from "@/lib/placeholder-media";

type Props = {
  product: ProductListItem;
  showQuickAdd?: boolean;
  /** Set on the first cards of a page, which are its largest visible images. */
  priority?: boolean;
  /** Fires when a card link is clicked (e.g. close search overlay). */
  onNavigate?: () => void;
};

export function ProductCard({
  product,
  showQuickAdd = true,
  priority = false,
  onNavigate,
}: Props) {
  const image = product.imageUrl ?? defaultProductImage;
  const rangeLabel = primaryCollectionEyebrow(product.collectionSlugs ?? []);
  const maxKobo = product.maxPriceKobo ?? product.priceKobo;
  const showFrom = maxKobo > product.priceKobo && product.priceKobo > 0;

  return (
    <article className="group flex flex-col">
      <Link
        href={`/products/${product.slug}`}
        className="relative block"
        onClick={() => onNavigate?.()}
      >
        <div className="relative aspect-square overflow-hidden bg-stone-100">
          <Image
            src={image}
            alt={product.name}
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 50vw, 25vw"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
          />
          {product.comingSoon ? (
            <span className="absolute left-2 top-2 bg-stone-900/90 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
              Coming soon
            </span>
          ) : rangeLabel ? (
            <span className="absolute left-2 top-2 bg-white/95 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-stone-800">
              {rangeLabel}
            </span>
          ) : product.isNewSeason ? (
            <span className="absolute left-2 top-2 bg-white/95 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-stone-800">
              New
            </span>
          ) : null}
        </div>
      </Link>
      <div className="mt-3 flex flex-1 flex-col">
        <Link
          href={`/products/${product.slug}`}
          className="font-medium leading-snug text-stone-900"
          onClick={() => onNavigate?.()}
        >
          {product.name}
        </Link>
        <p className="mt-1 text-sm text-stone-500">
          {product.texture} · {product.colour}
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          {product.comingSoon ? (
            <p className="text-sm text-stone-600">Coming soon</p>
          ) : Number.isFinite(product.priceKobo) && product.priceKobo > 0 ? (
            <p className="text-sm font-medium text-stone-900">
              <DisplayPrice kobo={product.priceKobo} from={showFrom} />
            </p>
          ) : (
            <p className="text-sm text-stone-600">No price</p>
          )}
          {showQuickAdd ? (
            <PlainLink
              href={`/products/${product.slug}`}
              tone="default"
              size="label"
              className="shrink-0"
              onClick={() => onNavigate?.()}
            >
              {product.comingSoon ? "Notify me" : "Choose"}
            </PlainLink>
          ) : null}
        </div>
        {!product.comingSoon && !product.inStock ? (
          <p className="mt-1 text-xs text-amber-800">Out of stock</p>
        ) : null}
      </div>
    </article>
  );
}