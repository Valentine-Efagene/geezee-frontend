"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { Disclosure } from "@/components/disclosure";
import { ProductGallery } from "@/components/product-gallery";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { DisplayPrice } from "@/components/display-price";
import { useShoppingRegion } from "@/components/shopping-region-provider";
import type { ProductDetail } from "@/lib/catalog";
import { primaryCollectionEyebrow } from "@/lib/collection-label";
import { plainLinkClass } from "@/lib/plain-link";
import { NumberField } from "@/components/ui/number-field";

export function ProductDetailView({ product }: { product: ProductDetail }) {
  const { addLine } = useCart();
  const { isBrowseCurrency, formatKobo } = useShoppingRegion();
  const rangeLabel = primaryCollectionEyebrow(product.collectionSlugs);

  const defaultVariant = useMemo(
    () =>
      product.variants.find((v) => v.isDefault) ?? product.variants[0] ?? null,
    [product.variants],
  );
  const [variantId, setVariantId] = useState(defaultVariant?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const variant =
    product.variants.find((v) => v.id === variantId) ?? defaultVariant;

  const canAdd = Boolean(variant && variant.stock > 0);
  const needsVariant =
    product.variants.length > 1 && !variantId;

  function onAdd() {
    if (!variant || variant.stock <= 0) return;
    const image =
      product.media.find((m) => m.kind === "image")?.url ?? product.media[0]?.url ?? null;
    addLine(
      {
        variantId: variant.id,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        variantLabel: variant.label,
        priceKobo: variant.priceKobo,
        imageUrl: image,
      },
      quantity,
    );
  }

  const addLabel = needsVariant
    ? "Choose your edit"
    : canAdd
      ? "Add to bag"
      : "Out of stock";

  return (
    <div className="pb-28 lg:pb-16">
      <div className="lg:mx-auto lg:max-w-6xl lg:grid lg:grid-cols-2 lg:gap-10 lg:px-4 lg:py-10">
        <ProductGallery
          items={product.media}
          productName={product.name}
        />

        <div className="px-4 py-8 lg:px-0 lg:py-0">
          <Link
            href="/shop"
            className={`text-xs ${plainLinkClass} text-stone-500 hover:text-stone-800`}
          >
            Back to shop
          </Link>

          {rangeLabel ? (
            <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-stone-500">
              {rangeLabel}
              {product.isNewSeason ? " · New this season" : ""}
            </p>
          ) : product.isNewSeason ? (
            <p className="mt-6 text-xs font-medium uppercase tracking-widest text-stone-500">
              New this season
            </p>
          ) : null}

          <h1 className="mt-3 font-serif text-3xl text-stone-900 sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            {product.texture} · {product.colour} · {product.laceType} lace
          </p>
          {variant ? (
            <p className="mt-4 text-xl font-medium text-stone-900">
              <DisplayPrice kobo={variant.priceKobo} />
            </p>
          ) : null}
          {isBrowseCurrency ? (
            <p className="mt-1 text-xs text-stone-500">Checkout in ₦.</p>
          ) : null}

          {product.variants.length > 1 ? (
            <div className="mt-8">
              <p className="text-sm font-medium text-stone-800">Your edit</p>
              {needsVariant ? (
                <p className="mt-1 text-xs text-stone-500" role="status">
                  Choose an edit to continue.
                </p>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <Button
                    key={v.id}
                    type="button"
                    size="sm"
                    variant={variantId === v.id ? "primary" : "secondary"}
                    disabled={v.stock <= 0}
                    onClick={() => setVariantId(v.id)}
                    className={cn(
                      variantId === v.id && "shadow-sm",
                      variantId !== v.id && "border-stone-300",
                      v.stock <= 0 && "opacity-40",
                    )}
                  >
                    {v.label}
                    {v.length ? ` · ${v.length}` : ""}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-6">
            <div>
              <p className="text-sm font-medium text-stone-800">Quantity</p>
              <NumberField
                className="mt-2"
                variant="plain"
                value={quantity}
                min={1}
                max={variant?.stock ?? 99}
                aria-label="Quantity"
                onValueChange={setQuantity}
              />
            </div>
            <p className="text-sm text-stone-600">
              {variant && variant.stock > 0
                ? `${variant.stock} in stock`
                : "Out of stock"}
            </p>
          </div>

          <Button
            type="button"
            disabled={!canAdd || needsVariant}
            onClick={onAdd}
            fullWidth
            className="mt-8 hidden disabled:opacity-40 lg:inline-flex lg:w-auto lg:min-w-[220px]"
          >
            {addLabel}
          </Button>

          <div className="mt-10">
            {product.description ? (
              <Disclosure title="About this piece" defaultOpen>
                <p>{product.description}</p>
              </Disclosure>
            ) : null}
            {product.careGuide ? (
              <Disclosure title="Care">
                <p>{product.careGuide}</p>
              </Disclosure>
            ) : null}
            {product.deliveryInfo ? (
              <Disclosure title="Delivery">
                <p>{product.deliveryInfo}</p>
              </Disclosure>
            ) : (
              <Disclosure title="Delivery">
                <p>
                  Nationwide shipping. Typical timelines and fees are in our{" "}
                  <Link
                    href="/policies/shipping-delivery"
                    className={`${plainLinkClass} text-stone-700 hover:text-stone-900`}
                  >
                    shipping policy
                  </Link>
                  .
                </p>
              </Disclosure>
            )}
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 border-t border-stone-200 bg-[#faf8f5]/95 p-4 backdrop-blur lg:hidden">
        <Button
          type="button"
          disabled={!canAdd || needsVariant}
          onClick={onAdd}
          fullWidth
          className="disabled:opacity-40"
        >
          {addLabel}
          {variant && canAdd && !needsVariant
            ? ` · ${formatKobo(variant.priceKobo * quantity)}`
            : ""}
        </Button>
      </div>
    </div>
  );
}