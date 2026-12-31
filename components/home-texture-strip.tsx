import Image from "next/image";
import Link from "next/link";
import { PlainLink } from "@/components/ui/plain-link";
import type { ProductListItem } from "@/lib/catalog";
import { textureSpotlights } from "@/lib/home-fallback";
import type { TextureTile } from "@/lib/shop-pages";

/** Leaves out a texture with nothing in it. `products` is null when the shop did not load: then all are shown. */
export function HomeTextureStrip({
  products,
  tiles = [],
}: {
  products: ProductListItem[] | null;
  /** The owner's own pictures and words. */
  tiles?: TextureTile[];
}) {
  const textures = textureSpotlights
    .filter(
      (item) => !products || products.some((p) => p.texture === item.texture),
    )
    .map((item) => {
      const own = tiles.find((t) => t.texture === item.texture);
      return {
        ...item,
        image: own?.imageUrl ?? item.image,
        alt: own?.alt ?? item.label,
        blurb: own?.description ?? item.blurb,
      };
    });
  if (textures.length === 0) return null;

  return (
    <section className="border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl text-stone-900">Shop by texture</h2>
            <p className="mt-1 text-sm text-stone-600">
              Find the movement that matches your vibe.
            </p>
          </div>
          <PlainLink href="/shop" tone="default" size="md">
            Full catalogue
          </PlainLink>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {textures.map((item) => (
            <Link
              key={item.label}
              href={`/shop?texture=${item.texture}`}
              className="group relative overflow-hidden rounded-sm bg-stone-100"
            >
              <div className="relative aspect-[4/5]">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-stone-900/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <p className="text-xs uppercase tracking-[0.2em] text-stone-200">Texture</p>
                  <p className="font-serif text-xl font-bold">{item.label}</p>
                  <p className="mt-1 text-xs text-stone-200">{item.blurb}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}