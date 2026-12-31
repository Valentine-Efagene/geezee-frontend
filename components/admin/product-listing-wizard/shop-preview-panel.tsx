import Image from "next/image";
import { defaultProductImage } from "@/lib/placeholder-media";
import { formatNgn } from "@/lib/format";
import { formatLaceLabel, formatTextureLabel } from "@/lib/admin-catalog";

import type { ProductStatus } from "@/lib/product-status";

type Props = {
  name: string;
  texture: string;
  colour: string;
  laceType: string;
  coverUrl: string | null;
  status: ProductStatus;
  minPriceKobo: number | null;
  hasRealVariants?: boolean;
};

export function ShopPreviewPanel({
  name,
  texture,
  colour,
  laceType,
  coverUrl,
  status,
  minPriceKobo,
  hasRealVariants = true,
}: Props) {
  const badge =
    status === "coming_soon"
      ? "Coming soon"
      : status === "draft"
        ? "Draft"
        : null;
  const image = coverUrl ?? defaultProductImage;
  const lace = formatLaceLabel(laceType);
  const metaParts = [
    formatTextureLabel(texture),
    colour.trim() || null,
    lace,
  ].filter(Boolean);

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-6 rounded-none border border-stone-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
          Shop preview
        </p>
        <div className="mt-4 rounded-none border border-stone-100 bg-stone-50 p-3">
          <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-stone-200">
            {coverUrl ? (
              <Image
                src={image}
                alt={name || "Product preview"}
                fill
                className="object-cover"
                sizes="280px"
              />
            ) : (
              <div className="flex h-full items-center justify-center p-4 text-center text-xs text-stone-600">
                Your cover photo appears here
              </div>
            )}
            {badge ? (
              <span className="absolute right-2 top-2 bg-stone-900/90 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
                {badge}
              </span>
            ) : null}
          </div>
          <div className="mt-3 space-y-1">
            <p className="font-medium leading-snug text-stone-900">
              {name.trim() || "Product name"}
            </p>
            <p className="text-sm text-stone-500">
              {metaParts.length ? metaParts.join(" · ") : "Texture · colour · lace"}
            </p>
            <p className="text-sm font-medium text-stone-900">
              {hasRealVariants && minPriceKobo != null && minPriceKobo > 100
                ? `From ${formatNgn(minPriceKobo)}`
                : status === "coming_soon"
                  ? "Coming soon"
                  : "Add a variant to set price"}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-stone-500">
          This is how the card will look in the shop grid. It updates as you
          type.
        </p>
      </div>
    </aside>
  );
}