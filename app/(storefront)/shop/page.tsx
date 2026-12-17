import type { Metadata } from "next";
import { Suspense } from "react";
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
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
      ) : failed ? (
        <EmptyState
          title="The shop did not load"
          description="Something went wrong on our side. Please try again."
          action={{ label: "Try again", href: "/shop" }}
          className="mt-4"
        />
      ) : (
        <EmptyState
          title={collection ? "Nothing in this range yet" : "No pieces match"}
          description={
            hasFilters
              ? "Try another range or clear your filters."
              : "New drops land here soon."
          }
          action={{ label: "Shop all", href: "/shop" }}
          className="mt-4"
        />
      )}
    </div>
  );
}