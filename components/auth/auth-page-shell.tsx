import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { plainLinkClass } from "@/lib/plain-link";
import { unsplash } from "@/lib/placeholder-media";

type Props = {
  children: ReactNode;
};

/** Split editorial + form — mobile banner, desktop image column. */
export function AuthPageShell({ children }: Props) {
  return (
    <div className="relative flex min-h-dvh flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-4 px-6 pt-6 sm:px-8 sm:pt-8 lg:px-10 lg:pt-10">
        <Logo height={32} className="pointer-events-auto h-8 w-auto" inverted href="/" priority />
        <Link
          href="/shop"
          className={`${plainLinkClass} pointer-events-auto shrink-0 pt-1 text-[11px] font-medium uppercase tracking-[0.18em] text-white/90 hover:text-white lg:text-stone-600 lg:hover:text-stone-900`}
        >
          Continue shopping
        </Link>
      </div>
      <div className="relative min-h-[11rem] overflow-hidden sm:min-h-[13rem] lg:min-h-0">
        <Image
          src={unsplash.editorialHero}
          alt=""
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-stone-950/92 via-stone-900/35 to-stone-800/25"
          aria-hidden
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_30%_100%,transparent_0%,rgba(28,25,23,0.35)_100%)]" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-stone-400">
            Your Geezee account
          </p>
          <p className="mt-2 max-w-sm font-serif text-2xl leading-snug text-white sm:text-[1.65rem] lg:text-3xl">
            Past orders and a bag that follows you.
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col bg-white lg:border-l lg:border-stone-200">
        <div className="flex flex-1 flex-col">{children}</div>
        <p className="shrink-0 border-t border-stone-100 px-4 py-4 text-center text-[11px] uppercase tracking-[0.14em] text-stone-400">
          Checkout in ₦ · Delivery across Nigeria
        </p>
      </div>
    </div>
  );
}