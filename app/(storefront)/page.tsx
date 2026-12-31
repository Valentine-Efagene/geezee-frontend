import Link from "next/link";
import { CatalogOfflineBanner } from "@/components/catalog-offline-banner";
import { HomeHero } from "@/components/home-hero";
import { HomeEditorialSection } from "@/components/home-editorial-section";
import { HomeRangesSection } from "@/components/home-ranges-section";
import { CurrencyNotice } from "@/components/currency-notice";
import { HomeTextureStrip } from "@/components/home-texture-strip";
import { ProductCard } from "@/components/product-card";
import { getHomeOptional, listProducts } from "@/lib/catalog";
import { resolveHome } from "@/lib/home-fallback";
import { getShopContent } from "@/lib/store-settings";
import { defaultHeroImage } from "@/lib/placeholder-media";

export default async function HomePage() {
  const [apiHome, catalogue, content] = await Promise.all([
    getHomeOptional(),
    listProducts().catch(() => null),
    getShopContent(),
  ]);
  const { home, catalogLive } = resolveHome(apiHome);

  return (
    <>
      <CatalogOfflineBanner live={catalogLive} />
      <HomeHero
        tagline={home.tagline}
        heroImageUrl={home.heroImageUrl || defaultHeroImage}
        trust={home.trust}
      />

      <HomeRangesSection products={catalogue} />

      <CurrencyNotice />

      {home.newThisSeason.length > 0 ? (
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl text-stone-900">New this season</h2>
            <p className="mt-1 text-sm text-stone-600">Fresh drops and limited edits.</p>
          </div>
          <Link
            href="/shop?sort=newest"
            className="shrink-0 text-sm text-stone-600 hover:text-stone-900"
          >
            View all
          </Link>
        </div>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {home.newThisSeason.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
      </section>
      ) : null}

      <HomeTextureStrip products={catalogue} tiles={content?.textureTiles} />

      <HomeEditorialSection />

      {home.featured.length > 0 ? (
      <section className="border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl text-stone-900">Featured edits</h2>
              <p className="mt-1 text-sm text-stone-600">
                Curated picks from the Geezee catalogue.
              </p>
            </div>
            <Link
              href="/shop"
              className="shrink-0 text-sm text-stone-600 hover:text-stone-900"
            >
              View all
            </Link>
          </div>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
              {home.featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
        </div>
      </section>
      ) : null}

    </>
  );
}