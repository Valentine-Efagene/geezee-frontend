import Link from "next/link";
import { CatalogOfflineBanner } from "@/components/catalog-offline-banner";
import { HeroMedia } from "@/components/hero-media";
import { HomeEditorialSection } from "@/components/home-editorial-section";
import { HomeRangesSection } from "@/components/home-ranges-section";
import { EmptyState } from "@/components/empty-state";
import { HomeTextureStrip } from "@/components/home-texture-strip";
import { ProductCard } from "@/components/product-card";
import { getHomeOptional } from "@/lib/catalog";
import { resolveHome } from "@/lib/home-fallback";
import { defaultHeroImage } from "@/lib/placeholder-media";

export default async function HomePage() {
  const apiHome = await getHomeOptional();
  const { home, catalogLive } = resolveHome(apiHome);

  return (
    <>
      <CatalogOfflineBanner live={catalogLive} />
      <section className="relative min-h-dvh overflow-hidden bg-stone-900 text-white">
        <HeroMedia
          imageUrl={home.heroImageUrl || defaultHeroImage}
          alt="Geezee campaign"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-900/35 to-stone-900/20" />
        <div className="relative mx-auto flex min-h-dvh max-w-6xl flex-col justify-end px-4 pb-16 pt-[9.5rem] sm:pt-[10.5rem]">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-stone-200">
            Geezee Hairs · Nigeria
          </p>
          <h1 className="mt-3 max-w-2xl font-serif text-4xl leading-tight sm:text-5xl md:text-6xl">
            {home.tagline}
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-stone-200 sm:text-base">
            HD lace fronts and ready-to-wear units — natural textures, couture lengths, and
            careful finishing in every drop.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/shop"
              className="inline-flex rounded-sm bg-white px-6 py-3 text-sm font-medium text-stone-900"
            >
              Shop all wigs
            </Link>
            <Link
              href="/shop?sort=newest"
              className="inline-flex rounded-sm border border-white/40 px-6 py-3 text-sm font-medium text-white backdrop-blur-sm"
            >
              New this season
            </Link>
          </div>
        </div>
      </section>

      <HomeRangesSection />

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
        {catalogLive && home.newThisSeason.length === 0 ? (
          <EmptyState
            compact
            className="mt-8 rounded-sm border border-stone-100 bg-[#faf8f5]"
            title="Nothing new yet"
            description="Check back soon for fresh drops."
            action={{ label: "Shop all", href: "/shop" }}
          />
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {home.newThisSeason.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <HomeTextureStrip />

      <HomeEditorialSection />

      <section className="border-t border-stone-200 bg-[#faf8f5]">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-serif text-2xl text-stone-900">Featured edits</h2>
          <p className="mt-1 text-sm text-stone-600">Curated picks from the Geezee catalogue.</p>
          {catalogLive && home.featured.length === 0 ? (
            <EmptyState
              compact
              className="mt-8 rounded-sm border border-stone-100 bg-white"
              title="No featured edits yet"
              description="Curated picks will appear here."
              action={{ label: "Shop all", href: "/shop" }}
            />
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
              {home.featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-stone-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:grid-cols-3">
          {home.trust.map((item) => (
            <div key={item.title} className="rounded-sm border border-stone-100 bg-[#faf8f5] p-6">
              <h3 className="text-sm font-medium text-stone-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}