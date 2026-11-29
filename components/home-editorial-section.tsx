import Image from "next/image";
import Link from "next/link";
import { storyCampaignPoster } from "@/lib/campaign-media";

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

function RangeCta({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex flex-col text-white/90 transition-colors hover:text-white"
    >
      <span className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em]">
        {label}
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
      <span
        className="mt-2 h-px w-full min-w-[10rem] bg-white/35 transition-colors group-hover:bg-white/60"
        aria-hidden
      />
    </Link>
  );
}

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
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-stone-400">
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
          <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:gap-14">
            <RangeCta href="/shop?collection=classic" label="Shop Classic" />
            <RangeCta href="/shop?collection=elite" label="Shop Elite" />
          </div>
        </div>
      </div>
    </section>
  );
}