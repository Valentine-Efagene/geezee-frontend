"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/cart-provider";
import { useAuth } from "@/components/auth-provider";
import { Icon } from "@/components/icons/icon";
import { BagIcon } from "@/components/icons/bag-icon";
import { SearchIcon } from "@/components/icons/search-icon";
import { UserIcon } from "@/components/icons/user-icon";
import { Logo } from "@/components/logo";
import { StorefrontPrimaryNav } from "@/components/storefront-primary-nav";
import { ShoppingRegionControl } from "@/components/shopping-region-control";
import { useSearch } from "@/components/search/search-provider";
import { useStorefrontChrome } from "@/components/storefront-chrome-context";
import { bagAriaLabel } from "@/lib/bag-label";
import { cn } from "@/lib/cn";

function navIconClass(active: boolean, overlay: boolean) {
  return cn(
    "inline-flex h-[44px] w-[44px] items-center justify-center rounded-sm transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-10 sm:w-10",
    overlay
      ? active
        ? "bg-white/15 text-white focus-visible:outline-white"
        : "text-white/90 hover:bg-white/10 hover:text-white focus-visible:outline-white"
      : active
        ? "bg-stone-100 text-stone-900 focus-visible:outline-stone-900"
        : "text-stone-700 hover:bg-stone-100/80 hover:text-stone-900 focus-visible:outline-stone-900",
  );
}

export function SiteHeader() {
  const { overlay } = useStorefrontChrome();
  const { count, openBag, bagOpen } = useCart();
  const { session } = useAuth();
  const pathname = usePathname();

  const accountHref = !session
    ? "/login"
    : session.role === "admin"
      ? "/admin"
      : "/dashboard";

  const accountPageActive = !session
    ? pathname === "/login" ||
      pathname.startsWith("/signup") ||
      pathname.startsWith("/forgot-password")
    : session.role === "admin"
      ? pathname === "/admin" || pathname.startsWith("/admin/")
      : pathname === "/dashboard" ||
        pathname.startsWith("/settings") ||
        pathname === "/profile" ||
        pathname.startsWith("/addresses");

  const { open: searchOpen, openSearch } = useSearch();

  const accountAriaLabel = !session
    ? "Sign in"
    : session.role === "admin"
      ? "Admin"
      : "Account";

  return (
    <header className={cn("transition-colors duration-300", !overlay && "bg-white")}>
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-3 sm:gap-4 sm:py-4">
          <div className="flex min-w-0 items-center">
            <ShoppingRegionControl className="hidden sm:block" />
          </div>

          <div className="flex flex-col items-center justify-self-center">
            <Logo
              height={34}
              className="h-[34px] w-auto sm:h-9"
              inverted={overlay}
              priority
            />
          </div>

          <div
            className="flex items-center justify-end gap-0.5 sm:gap-1"
            role="group"
            aria-label="Quick actions"
          >
            <ShoppingRegionControl className="mr-1 sm:hidden" />
            <button
              type="button"
              className={navIconClass(searchOpen, overlay)}
              aria-label="Search"
              aria-expanded={searchOpen}
              aria-haspopup="dialog"
              onClick={openSearch}
            >
              <SearchIcon />
            </button>
            <Link
              href="/wishlist"
              className={cn(
                navIconClass(pathname === "/wishlist", overlay),
                "hidden sm:inline-flex",
              )}
              aria-label="Wishlist"
              aria-current={pathname === "/wishlist" ? "page" : undefined}
            >
              <Icon icon={Heart} className="size-[22px]" />
            </Link>
            <button
              type="button"
              className={cn(
                navIconClass(cartActive(pathname) || bagOpen, overlay),
                "relative",
              )}
              aria-haspopup="dialog"
              aria-expanded={bagOpen}
              aria-label={bagAriaLabel(count)}
              onClick={openBag}
            >
              <BagIcon />
              {count > 0 ? (
                <span
                  className={cn(
                    "absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-medium tabular-nums",
                    overlay
                      ? "bg-white text-stone-900"
                      : "bg-stone-900 text-white",
                  )}
                >
                  {count > 9 ? "9+" : count}
                </span>
              ) : null}
            </button>
            <Link
              href={accountHref}
              className={navIconClass(accountPageActive, overlay)}
              aria-label={accountAriaLabel}
              aria-current={accountPageActive ? "page" : undefined}
            >
              <UserIcon />
            </Link>
          </div>
        </div>

        <Suspense fallback={null}>
          <StorefrontPrimaryNav />
        </Suspense>
      </div>
    </header>
  );
}

function cartActive(pathname: string) {
  return pathname === "/cart" || pathname.startsWith("/cart/");
}