"use client";

import Image from "next/image";
import Link from "next/link";
import { DisplayPrice } from "@/components/display-price";
import { PlainLink } from "@/components/ui/plain-link";
import { WishlistButton } from "@/components/wishlist-button";
import type { ProductListItem } from "@/lib/catalog";
import { primaryCollectionEyebrow } from "@/lib/collection-label";
import { colourText } from "@/lib/colours";
import { cn } from "@/lib/cn";
import { defaultProductImage } from "@/lib/placeholder-media";

type Props = {
  product: ProductListItem;
  showQuickAdd?: boolean;
  /** Set on the first cards of a page, which are its largest visible images. */
  priority?: boolean;
  /** Opens the product in this colour, such as the one being filtered by. */
  colour?: string;
  /** Fires when a card link is clicked (e.g. close search overlay). */
  onNavigate?: () => void;
};

export function ProductCard({
  product,
  showQuickAdd = true,
  priority = false,
  colour,
  onNavigate,
}: Props) {
  const href = `/products/${product.slug}${colour ? `?colour=${encodeURIComponent(colour)}` : ""}`;
  const image = product.imageUrl ?? defaultProductImage;
  const rangeLabel = primaryCollectionEyebrow(product.collectionSlugs ?? []);
  const maxKobo = product.maxPriceKobo ?? product.priceKobo;
  const showFrom = maxKobo > product.priceKobo && product.priceKobo > 0;
  const unavailable = !product.comingSoon && !product.inStock;
  const soldOut = unavailable && !product.preorder;

  return (
    <article className="group relative flex flex-col">
      <Link
        href={href}
        className="relative block"
        onClick={() => onNavigate?.()}
      >
        <div className="relative aspect-square overflow-hidden bg-stone-100">
          <Image
            src={image}
            alt={product.name}
            fill
            className={cn(
              "object-cover transition duration-500 group-hover:scale-[1.03]",
              soldOut && "opacity-50 grayscale",
            )}
            sizes="(max-width: 640px) 50vw, 25vw"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
          />
          {product.comingSoon ? (
            <span className="absolute left-2 top-2 bg-stone-900/90 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
              Coming soon
            </span>
          ) : unavailable ? (
            <span className="absolute inset-x-0 bottom-0 bg-stone-900/90 px-2 py-2 text-center text-xs font-medium uppercase tracking-wider text-white">
              {soldOut ? "Out of stock" : "Pre-order"}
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
      <WishlistButton
        productId={product.id}
        productName={product.name}
        className="absolute right-0 top-0 bg-white/80"
      />
      <div className="mt-3 flex flex-1 flex-col">
        <Link
          href={href}
          className="font-medium leading-snug text-stone-900"
          onClick={() => onNavigate?.()}
        >
          {product.name}
        </Link>
        <p className="mt-1 text-sm text-stone-500">
          {product.texture} · {colourText(product)}
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          {product.comingSoon && !product.priceKobo ? (
            <p className="text-sm text-stone-600">Coming soon</p>
          ) : Number.isFinite(product.priceKobo) && product.priceKobo > 0 ? (
            <p
              className={cn(
                "text-sm font-medium",
                soldOut ? "text-stone-500" : "text-stone-900",
              )}
            >
              <DisplayPrice kobo={product.priceKobo} from={showFrom} was={product.wasPriceKobo} />
            </p>
          ) : (
            <p className="text-sm text-stone-600">No price</p>
          )}
          {showQuickAdd ? (
            <PlainLink
              href={href}
              tone="default"
              size="label"
              className="shrink-0"
              onClick={() => onNavigate?.()}
            >
              {product.preorder && !product.inStock
                ? "Pre-order"
                : product.comingSoon || soldOut
                  ? "View"
                  : "Choose"}
            </PlainLink>
          ) : null}
        </div>
      </div>
    </article>
  );
}