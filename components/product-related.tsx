import { ProductCard } from "@/components/product-card";
import type { ProductListItem } from "@/lib/catalog";

export function ProductRelated({
  products,
}: {
  products: ProductListItem[];
}) {
  if (products.length === 0) return null;

  return (
    <section className="border-t border-stone-200 bg-[#faf8f5]">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-serif text-2xl text-stone-900">You may also like</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} showQuickAdd />
          ))}
        </div>
      </div>
    </section>
  );
}