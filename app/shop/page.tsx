import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { ShopFilters } from "@/components/shop-filters";
import { listProducts } from "@/lib/catalog";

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
  const query = {
    texture: param(sp, "texture"),
    colour: param(sp, "colour"),
    lace: param(sp, "lace"),
    sort: param(sp, "sort") ?? "newest",
  };

  const filters: Record<string, string> = {};
  if (query.texture) filters.texture = query.texture;
  if (query.colour) filters.colour = query.colour;
  if (query.lace) filters.lace = query.lace;
  if (query.sort) filters.sort = query.sort;

  let products: Awaited<ReturnType<typeof listProducts>> = [];
  try {
    products = await listProducts(filters);
  } catch {
    products = [];
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Shop</h1>
      <p className="mt-2 text-sm text-stone-600">
        Wigs and lace units, priced in ₦.
      </p>
      <Suspense fallback={<div className="mt-8 h-20" />}>
        <ShopFilters pieceCount={products.length} />
      </Suspense>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:mt-8 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      {products.length === 0 ? (
        <p className="mt-12 text-center text-sm text-stone-500">
          No products match these filters.
        </p>
      ) : null}
    </div>
  );
}