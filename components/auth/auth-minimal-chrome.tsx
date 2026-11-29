import Link from "next/link";
import { Logo } from "@/components/logo";

/** Slim header for sign-in / sign-up — no bag, nav, or promo bar. */
export function AuthMinimalChrome() {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-[3.75rem]">
        <Logo height={32} className="h-8 w-auto" />
        <p className="hidden flex-1 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-stone-400 sm:block">
          Account
        </p>
        <Link
          href="/shop"
          className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone-600 transition-colors hover:text-stone-900"
        >
          Continue shopping
        </Link>
      </div>
    </header>
  );
}