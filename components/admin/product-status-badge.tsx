import { productStatusLabel, type ProductStatus } from "@/lib/product-status";

const styles: Record<ProductStatus, string> = {
  draft: "border-stone-200 bg-stone-100 text-stone-600",
  coming_soon: "border-amber-200 bg-amber-50 text-amber-900",
  published: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {productStatusLabel(status)}
    </span>
  );
}