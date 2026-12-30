import { CheckCircle2, Clock3, FilePenLine } from "lucide-react";
import { Icon } from "@/components/icons/icon";
import { productStatusLabel, type ProductStatus } from "@/lib/product-status";

const styles: Record<ProductStatus, string> = {
  draft: "border-stone-200 bg-stone-100 text-stone-600",
  coming_soon: "border-amber-200 bg-amber-50 text-amber-900",
  published: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

const icons: Record<ProductStatus, typeof FilePenLine> = {
  draft: FilePenLine,
  coming_soon: Clock3,
  published: CheckCircle2,
};

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      <Icon icon={icons[status]} className="size-3" />
      {productStatusLabel(status)}
    </span>
  );
}