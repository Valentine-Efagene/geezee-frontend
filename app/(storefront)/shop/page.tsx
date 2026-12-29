import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogOfflineBanner } from "@/components/catalog-offline-banner";
import { EmptyState } from "@/components/empty-state";
import { ProductCard } from "@/components/product-card";
import { ShopFilters } from "@/components/shop-filters";
import { shopHeadingForCollection } from "@/lib/collection-label";
import { listProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse Geezee lace units and wigs — filter by texture, colour, range, and coming soon drops.",
  alternates: { canonical: "/shop" },
};

type SearchParams = Record<string, string | string[] | undefined>;

function param(sp: SearchParams, key: string): string | undefined {
  const v = sp[key];
  if (Array.isArray(v)) return v[0];
  return v;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const collection = param(sp, "collection");
  const query = {
    texture: param(sp, "texture"),
    colour: param(sp, "colour"),
    lace: param(sp, "lace"),
    sort: param(sp, "sort") ?? "newest",
    collection,
    availability: param(sp, "availability"),
  };

  const filters: Record<string, string> = {};
  if (query.texture) filters.texture = query.texture;
  if (query.colour) filters.colour = query.colour;
  if (query.lace) filters.lace = query.lace;
  if (query.sort) filters.sort = query.sort;
  if (query.collection) filters.collection = query.collection;
  if (query.availability) filters.availability = query.availability;

  let products: Awaited<ReturnType<typeof listProducts>> = [];
  let failed = false;
  try {
    products = await listProducts(filters);
  } catch {
    failed = true;
  }

  const { title, subtitle } = shopHeadingForCollection(collection);
  const hasFilters =
    Boolean(query.texture) ||
    Boolean(query.colour) ||
    Boolean(query.lace) ||
    Boolean(collection) ||
    Boolean(query.availability) ||
    query.sort !== "newest";

  const emptyTitle = collection
    ? "Nothing in this range yet"
    : hasFilters
      ? "No pieces match"
      : "Pieces coming soon";

  const emptyDescription = failed
    ? "Something went wrong on our side. Please try again."
    : collection
      ? "We are still adding units to this range."
      : hasFilters
        ? "Try another texture, colour, or cap size — or clear your filters."
        : "We are updating the catalogue. New lace units land here first.";

  const emptyAction = hasFilters
    ? ({ label: "Clear filters", href: "/shop" } as const)
    : collection
      ? ({ label: "Shop all", href: "/shop" } as const)
      : ({ label: "Contact us", href: "/contact" } as const);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <CatalogOfflineBanner live={!failed} />
      <h1 className="font-serif text-3xl text-stone-900">{title}</h1>
      <p className="mt-2 text-sm text-stone-600">{subtitle}</p>
      <Suspense fallback={<div className="mt-8 h-20" />}>
        <ShopFilters pieceCount={products.length} />
      </Suspense>
      {products.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:mt-8 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 2} />
          ))}
        </div>
      ) : (
        <EmptyState
          framed
          className="mt-8 min-h-[min(40vh,320px)]"
          title={failed ? "The shop did not load" : emptyTitle}
          description={emptyDescription}
          action={
            failed
              ? { label: "Try again", href: "/shop" }
              : emptyAction
          }
        />
      )}
    </div>
  );
}