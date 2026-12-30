"use client";

import { useMemo, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { Disclosure } from "@/components/disclosure";
import { ProductGallery } from "@/components/product-gallery";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { ShareButton } from "@/components/share-button";
import { Stars } from "@/components/stars";
import { StockAlertForm } from "@/components/stock-alert-form";
import { WishlistButton } from "@/components/wishlist-button";
import { DisplayPrice } from "@/components/display-price";
import { useShoppingRegion } from "@/components/shopping-region-provider";
import type { ProductDetail } from "@/lib/catalog";
import type { ProductReviews } from "@/lib/reviews";
import type { SizeGuide } from "@/lib/store-settings";
import { primaryCollectionEyebrow } from "@/lib/collection-label";
import { PlainLink } from "@/components/ui/plain-link";
import { NumberField } from "@/components/ui/number-field";
import { ProductWaitlistForm } from "@/components/product-waitlist-form";

export function ProductDetailView({
  product,
  optionId,
  sizeGuide,
  reviews,
}: {
  product: ProductDetail;
  /** From a link to one option, such as a back-in-stock email. */
  optionId?: string;
  sizeGuide: SizeGuide;
  reviews: ProductReviews | null;
}) {
  const { addLine } = useCart();
  const { formatKobo } = useShoppingRegion();
  const rangeLabel = primaryCollectionEyebrow(product.collectionSlugs);

  const defaultVariant = useMemo(
    () =>
      product.variants.find((v) => v.id === optionId) ??
      product.variants.find((v) => v.isDefault && v.stock > 0) ??
      product.variants.find((v) => v.stock > 0) ??
      product.variants.find((v) => v.isDefault) ??
      product.variants[0] ??
      null,
    [product.variants, optionId],
  );
  const [variantId, setVariantId] = useState(defaultVariant?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const variant =
    product.variants.find((v) => v.id === variantId) ?? defaultVariant;

  const comingSoon = product.comingSoon ?? product.status === "coming_soon";
  const canAdd = !comingSoon && Boolean(variant && variant.stock > 0);
  const needsVariant =
    !comingSoon && product.variants.length > 0 && !variantId;

  const guide = [
    ["Length", sizeGuide.length],
    ["Density", sizeGuide.density],
    ["Cap size", sizeGuide.capSize],
  ].filter(([, text]) => text);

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
        maxQuantity: variant.stock,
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
          <PlainLink href="/shop" tone="subtle" size="xs" className="inline-flex items-center gap-1">
            Back to shop
          </PlainLink>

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
          {reviews?.count ? (
            <a
              href="#reviews"
              className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm text-stone-700 hover:text-stone-900"
            >
              <Stars rating={reviews.average} />
              {reviews.count} {reviews.count === 1 ? "review" : "reviews"}
            </a>
          ) : null}
          {comingSoon ? (
            <p className="mt-4 text-sm font-medium uppercase tracking-wider text-stone-600">
              Coming soon
            </p>
          ) : variant ? (
            <p className="mt-4 text-xl font-medium text-stone-900">
              <DisplayPrice kobo={variant.priceKobo} />
            </p>
          ) : null}
          {!comingSoon && product.variants.length > 0 ? (
            <div className="mt-8">
              <p className="text-sm font-medium text-stone-800">
                {product.variants.length === 1 ? "Your option" : "Choose an option"}
              </p>
              {needsVariant ? (
                <p className="mt-1 text-xs text-stone-500" role="status">
                  Pick an option to continue.
                </p>
              ) : variant ? (
                <p className="mt-1 text-xs text-stone-500" role="status">
                  Selected: {variant.label}
                </p>
              ) : null}
              <div
                className="mt-3 flex flex-wrap gap-2"
                role="group"
                aria-label="Product options"
              >
                {product.variants.map((v) => {
                  const selected = variantId === v.id;
                  const soldOut = v.stock <= 0;
                  return (
                    <Button
                      key={v.id}
                      type="button"
                      size="sm"
                      variant={selected ? "primary" : "secondary"}
                      aria-pressed={selected}
                      aria-label={
                        soldOut
                          ? `${v.label}, out of stock`
                          : v.label
                      }
                      onClick={() => {
                        setVariantId(v.id);
                        setQuantity((q) => Math.min(q, Math.max(v.stock, 1)));
                      }}
                      className={cn(
                        selected && "shadow-sm",
                        !selected && "border-stone-300",
                        soldOut && !selected && "text-stone-500 line-through",
                      )}
                    >
                      {v.label || [v.length, v.density].filter(Boolean).join(" · ")}
                    </Button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {comingSoon ? (
            <div className="mt-8">
              <ProductWaitlistForm
                productSlug={product.slug}
                productName={product.name}
              />
            </div>
          ) : variant && variant.stock <= 0 ? (
            <div className="mt-8">
              <StockAlertForm
                key={variant.id}
                slug={product.slug}
                variantId={variant.id}
                option={variant.label}
              />
            </div>
          ) : (
            <>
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
            </>
          )}

          <div className="mt-6 flex gap-6">
            <WishlistButton
              productId={product.id}
              productName={product.name}
              showLabel
            />
            <ShareButton title={product.name} path={`/products/${product.slug}`} />
          </div>

          <div className="mt-6">
            {product.description ? (
              <Disclosure title="About this piece" defaultOpen>
                <p>{product.description}</p>
              </Disclosure>
            ) : null}
            {guide.length ? (
              <Disclosure title="Length, density and cap size">
                <dl className="space-y-4">
                  {guide.map(([label, text]) => (
                    <div key={label}>
                      <dt className="font-medium text-stone-900">{label}</dt>
                      <dd className="mt-1 whitespace-pre-line">{text}</dd>
                    </div>
                  ))}
                </dl>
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
                  <PlainLink href="/policies/shipping-delivery" tone="default">
                    shipping policy
                  </PlainLink>
                  .
                </p>
              </Disclosure>
            )}
            <Disclosure title="Returns">
              <p>
                See our{" "}
                <PlainLink href="/policies/returns" tone="default">
                  returns policy
                </PlainLink>{" "}
                for eligibility, timelines, and how refunds work after your
                order is delivered.
              </p>
            </Disclosure>
          </div>
        </div>
      </div>

      {!comingSoon ? (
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
      ) : null}
    </div>
  );
}