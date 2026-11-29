import Image from "next/image";
import Link from "next/link";
import { unsplash } from "@/lib/placeholder-media";

const RANGES = [
  {
    slug: "classic",
    name: "Classic",
    blurb: "Everyday elevation. Natural textures and lengths for daily slay.",
    href: "/shop?collection=classic",
    image: unsplash.glamStyling,
  },
  {
    slug: "elite",
    name: "Elite",
    blurb: "Couture drops and premium finishes when you want the room to pause.",
    href: "/shop?collection=elite",
    image: unsplash.editorialHero,
  },
] as const;

export function HomeRangesSection() {
  return (
    <section className="border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-serif text-2xl text-stone-900">Our ranges</h2>
        <p className="mt-1 text-sm text-stone-600">
          Two edits, one standard — pick your lane.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {RANGES.map((range) => (
            <Link
              key={range.slug}
              href={range.href}
              className="group relative min-h-[280px] overflow-hidden rounded-sm bg-stone-900 text-white"
            >
              <Image
                src={range.image}
                alt=""
                fill
                className="object-cover opacity-80 transition duration-500 group-hover:scale-[1.02] group-hover:opacity-90"
                sizes="(max-width: 640px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-900/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-300">
                  Geezee {range.name}
                </p>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-stone-200">
                  {range.blurb}
                </p>
                <span className="mt-4 inline-block text-sm font-medium underline decoration-white/40 underline-offset-4">
                  Shop {range.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}