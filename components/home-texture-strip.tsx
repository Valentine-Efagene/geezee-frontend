import Image from "next/image";
import Link from "next/link";
import { plainLinkClass } from "@/lib/plain-link";
import { textureSpotlights } from "@/lib/home-fallback";

export function HomeTextureStrip() {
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
          <Link
            href="/shop"
            className={`text-sm font-medium ${plainLinkClass} text-stone-800 hover:text-stone-900`}
          >
            Full catalogue
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {textureSpotlights.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group relative overflow-hidden rounded-sm bg-stone-100"
            >
              <div className="relative aspect-[4/5]">
                <Image
                  src={item.image}
                  alt={item.label}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-stone-900/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <p className="text-xs uppercase tracking-[0.2em] text-stone-200">Texture</p>
                  <p className="font-serif text-xl">{item.label}</p>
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