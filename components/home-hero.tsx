import Link from "next/link";
import { HeroMedia } from "@/components/hero-media";
import type { HomePayload } from "@/lib/catalog";

type Props = {
  tagline: string;
  heroImageUrl: string;
  trust: HomePayload["trust"];
};

export function HomeHero({ tagline, heroImageUrl, trust }: Props) {
  return (
    <section className="relative flex min-h-dvh flex-col overflow-hidden bg-stone-900 text-white">
      <HeroMedia imageUrl={heroImageUrl} alt="Geezee campaign" />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-stone-950/55 via-stone-900/20 to-stone-950/75"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_45%,transparent_0%,rgba(28,25,23,0.45)_100%)]" aria-hidden />

      <div className="relative flex flex-1 flex-col items-center justify-center px-4 pb-10 pt-[10rem] text-center sm:pb-14 sm:pt-[11rem]">
        <h1 className="max-w-[14ch] font-serif text-[2.35rem] leading-[1.08] sm:max-w-none sm:text-5xl md:text-6xl md:leading-tight">
          {tagline}
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-stone-200/90 sm:text-base">
          Hand-finished HD lace — Classic for every day, Elite when it matters.
        </p>
        <Link
          href="/shop"
          className="group mt-10 inline-flex flex-col items-center text-white/90 transition-colors hover:text-white"
        >
          <span className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] sm:text-xs">
            Shop the collection
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
          <span
            className="mt-2 h-px w-full min-w-[12rem] bg-white/40 transition-colors group-hover:bg-white/70 sm:min-w-[14rem]"
            aria-hidden
          />
        </Link>
      </div>

      <HomeHeroTrustStrip trust={trust} />
    </section>
  );
}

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

function HomeHeroTrustStrip({
  trust,
}: {
  trust: HomePayload["trust"];
}) {
  return (
    <div className="relative border-t border-white/10 bg-stone-950/50 backdrop-blur-md">
      <ul className="mx-auto grid max-w-6xl sm:grid-cols-3 sm:divide-x sm:divide-white/10">
        {trust.map((item) => (
          <li
            key={item.title}
            className="border-b border-white/10 px-5 py-5 text-center last:border-b-0 sm:border-b-0 sm:px-6 sm:py-6"
          >
            <p className="font-serif text-base text-white sm:text-lg">{item.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-stone-300 sm:text-sm">
              {item.body}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}