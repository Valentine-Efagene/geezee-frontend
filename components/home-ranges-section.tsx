import Image from "next/image";
import Link from "next/link";
import { unsplash } from "@/lib/placeholder-media";

const RANGES = [
  {
    slug: "classic",
    index: "01",
    name: "Classic",
    blurb: "Everyday elevation.",
    href: "/shop?collection=classic",
    image: unsplash.glamStyling,
  },
  {
    slug: "elite",
    index: "02",
    name: "Elite",
    blurb: "When the room should pause.",
    href: "/shop?collection=elite",
    image: unsplash.editorialHero,
  },
] as const;

function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
    >
      <path
        d="M4 12 12 4M12 4H6M12 4v6"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HomeRangesSection() {
  return (
    <section className="border-t border-stone-200 bg-white" id="ranges">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-16 sm:pb-10">
        <h2 className="font-serif text-2xl text-stone-900 sm:text-[1.75rem]">
          Classic &amp; Elite
        </h2>
        <p className="mt-1 text-sm text-stone-600">
          Same standard. Different intent.
        </p>
      </div>

      <div className="grid gap-px bg-stone-200 sm:grid-cols-2">
        {RANGES.map((range) => (
          <Link
            key={range.slug}
            href={range.href}
            className="group relative min-h-[min(52vw,22rem)] overflow-hidden bg-stone-900 text-white sm:min-h-[320px] lg:min-h-[min(42vh,28rem)]"
          >
            <Image
              src={range.image}
              alt=""
              fill
              className="object-cover opacity-85 transition duration-700 group-hover:scale-[1.02] group-hover:opacity-90"
              sizes="(max-width: 640px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/92 via-stone-900/25 to-stone-900/10" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-stone-400">
                {range.index} · {range.name}
              </p>
              <p className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">
                {range.name}
              </p>
              <p className="mt-2 text-sm text-stone-300">{range.blurb}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-white/90 transition-colors group-hover:text-white">
                Shop {range.name}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
              <span
                className="mt-2 block h-px max-w-[10rem] bg-white/35 transition-colors group-hover:bg-white/60"
                aria-hidden
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}