"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatNgn } from "@/lib/format";
import type { ProductDetail } from "@/lib/catalog";
import { defaultProductImage } from "@/lib/placeholder-media";

export function ProductDetailView({ product }: { product: ProductDetail }) {
  const { addLine } = useCart();
  const defaultVariant = useMemo(
    () =>
      product.variants.find((v) => v.isDefault) ?? product.variants[0] ?? null,
    [product.variants],
  );
  const [variantId, setVariantId] = useState(defaultVariant?.id ?? "");
  const variant =
    product.variants.find((v) => v.id === variantId) ?? defaultVariant;

  const hero = product.media[0]?.url ?? defaultProductImage;

  function onAdd() {
    if (!variant || variant.stock <= 0) return;
    addLine({
      variantId: variant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      variantLabel: variant.label,
      priceKobo: variant.priceKobo,
      imageUrl: product.media[0]?.url ?? null,
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-28">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-stone-100">
          <Image
            src={hero}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />
        </div>
        <div>
          {product.isNewSeason ? (
            <p className="text-xs font-medium uppercase tracking-widest text-stone-500">
              New this season
            </p>
          ) : null}
          <h1 className="mt-2 font-serif text-3xl text-stone-900">
            {product.name}
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            {product.texture} · {product.colour} · {product.laceType} lace
          </p>
          {variant ? (
            <p className="mt-4 text-xl font-medium text-stone-900">
              {formatNgn(variant.priceKobo)}
            </p>
          ) : null}

          {product.variants.length > 1 ? (
            <div>
              <p className="mt-6 text-sm font-medium text-stone-800">Edit</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <Button
                    key={v.id}
                    type="button"
                    pill
                    size="sm"
                    variant={variantId === v.id ? "primary" : "secondary"}
                    onClick={() => setVariantId(v.id)}
                    className={cn(
                      variantId === v.id && "shadow-sm",
                      variantId !== v.id && "border-stone-300",
                    )}
                  >
                    {v.label}
                    {v.length ? ` · ${v.length}` : ""}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}

          <p className="mt-3 text-sm text-stone-600">
            {variant && variant.stock > 0
              ? `${variant.stock} in stock`
              : "Out of stock"}
          </p>

          <Button
            type="button"
            disabled={!variant || variant.stock <= 0}
            onClick={onAdd}
            fullWidth
            className="mt-8 disabled:opacity-40 sm:w-auto sm:min-w-[200px]"
          >
            Add to bag
          </Button>

          {product.description ? (
            <p className="mt-8 text-sm leading-relaxed text-stone-700">
              {product.description}
            </p>
          ) : null}
          {product.careGuide ? (
            <div className="mt-6 border-t border-stone-200 pt-6">
              <h2 className="text-sm font-medium text-stone-900">Care</h2>
              <p className="mt-2 text-sm text-stone-600">{product.careGuide}</p>
            </div>
          ) : null}
          {product.deliveryInfo ? (
            <div className="mt-6 border-t border-stone-200 pt-6">
              <h2 className="text-sm font-medium text-stone-900">Delivery</h2>
              <p className="mt-2 text-sm text-stone-600">
                {product.deliveryInfo}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 border-t border-stone-200 bg-[#faf8f5]/95 p-4 backdrop-blur sm:hidden">
        <Button
          type="button"
          disabled={!variant || variant.stock <= 0}
          onClick={onAdd}
          fullWidth
          className="disabled:opacity-40"
        >
          Add to bag · {variant ? formatNgn(variant.priceKobo) : ""}
        </Button>
      </div>
    </div>
  );
}