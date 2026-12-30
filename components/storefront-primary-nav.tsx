"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useStorefrontChrome } from "@/components/storefront-chrome-context";
import { cn } from "@/lib/cn";
import {
  isCollectionActive,
  isNewThisSeasonActive,
  isShopAllActive,
} from "@/lib/nav-active";

const LINKS = [
  {
    href: "/shop?collection=classic",
    label: "Classic",
    match: (collection: string | null) => isCollectionActive(collection, "classic"),
  },
  {
    href: "/shop?collection=elite",
    label: "Elite",
    match: (collection: string | null) => isCollectionActive(collection, "elite"),
    dotBefore: true,
  },
  {
    href: "/shop?sort=newest",
    label: "New this season",
    match: (collection: string | null, pathname: string, sort: string | null) =>
      isNewThisSeasonActive(pathname, collection, sort),
  },
  {
    href: "/shop",
    label: "Shop all",
    match: (collection: string | null, pathname: string, sort: string | null) =>
      isShopAllActive(pathname, collection, sort),
  },
] as const;

function navLinkClass(active: boolean, overlay: boolean) {
  return cn(
    "whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.1em] transition-colors duration-300 sm:text-xs sm:tracking-[0.16em]",
    overlay
      ? active
        ? "text-white underline decoration-white underline-offset-[7px]"
        : "text-white/80 hover:text-white"
      : active
        ? "text-stone-900 underline decoration-stone-900 underline-offset-[7px]"
        : "text-stone-600 hover:text-stone-900",
  );
}

export function StorefrontPrimaryNav() {
  const { overlay } = useStorefrontChrome();
  const pathname = usePathname();
  const params = useSearchParams();
  const collection = params.get("collection");
  const sort = params.get("sort");

  return (
    <nav
      className={cn(
        "border-t transition-colors duration-300",
        overlay ? "border-white/20" : "border-stone-200/80",
      )}
      aria-label="Collections and shop"
    >
      <ul className="mx-auto flex max-w-6xl items-center justify-between gap-3 overflow-x-auto px-4 py-3 text-center sm:justify-center sm:gap-8 sm:py-3.5">
        {LINKS.map((item) => {
          const active = item.match(collection, pathname, sort);
          return (
            <li key={item.href + item.label} className="shrink-0">
              <Link
                href={item.href}
                className={navLinkClass(active, overlay)}
                aria-current={active ? "page" : undefined}
              >
                {"dotBefore" in item && item.dotBefore ? (
                  <span
                    className={cn(
                      overlay ? "text-amber-200/90" : "text-amber-800/90",
                    )}
                  >
                    ·
                  </span>
                ) : null}
                {"dotBefore" in item && item.dotBefore ? " " : null}
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}