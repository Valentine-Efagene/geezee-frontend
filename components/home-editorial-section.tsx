import Image from "next/image";
import Link from "next/link";
import { storyCampaignPoster } from "@/lib/campaign-media";

export function HomeEditorialSection() {
  const poster = storyCampaignPoster();

  return (
    <section className="border-t border-stone-200 bg-stone-900 text-white">
      <div className="mx-auto grid max-w-6xl gap-0 lg:grid-cols-2">
        <div className="relative min-h-[52vh] lg:min-h-[68vh]">
          <Image
            src={poster}
            alt="Geezee editorial"
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-stone-950/40 to-transparent lg:from-transparent lg:to-stone-950/50" />
        </div>
        <div className="flex flex-col justify-center px-4 py-14 lg:px-12 lg:py-20">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-stone-300">
            The Geezee standard
          </p>
          <h2 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">
            More than a unit. A finish you can feel.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-stone-300">
            HD lace, thoughtful density, and textures chosen for Nigerian
            climates and global slay — Classic for everyday elevation, Elite when
            you want the room to pause.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/shop?collection=classic"
              className="inline-flex rounded-sm bg-white px-5 py-2.5 text-sm font-medium text-stone-900"
            >
              Shop Classic
            </Link>
            <Link
              href="/shop?collection=elite"
              className="inline-flex rounded-sm border border-white/35 px-5 py-2.5 text-sm font-medium text-white"
            >
              Shop Elite
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}