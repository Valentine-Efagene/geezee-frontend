"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/cart-provider";
import { useAuth } from "@/components/auth-provider";
import { Logo } from "@/components/logo";

function navLinkClass(active: boolean) {
  return active
    ? "font-medium text-stone-900 underline decoration-stone-900/50 underline-offset-[6px]"
    : "text-stone-600 hover:text-stone-900";
}

export function SiteHeader() {
  const { count } = useCart();
  const { session } = useAuth();
  const pathname = usePathname();
  const shopActive =
    pathname === "/shop" || pathname.startsWith("/shop/") || pathname.startsWith("/products/");
  const cartActive = pathname === "/cart" || pathname.startsWith("/cart/");
  const accountActive =
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/signup" ||
    pathname.startsWith("/signup/") ||
    pathname === "/forgot-password" ||
    pathname.startsWith("/forgot-password/");
  const accountHref = !session
    ? "/login"
    : session.role === "admin"
      ? "/admin"
      : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#faf8f5]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16">
        <Logo height={34} className="h-[34px] w-auto sm:h-9" priority />
        <nav className="flex items-center gap-5 text-sm" aria-label="Main">
          <Link href="/shop" className={navLinkClass(shopActive)} aria-current={shopActive ? "page" : undefined}>
            Shop
          </Link>
          <Link
            href="/cart"
            className={`relative ${navLinkClass(cartActive)}`}
            aria-current={cartActive ? "page" : undefined}
          >
            Bag
            {count > 0 ? (
              <span className="absolute -right-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-stone-900 px-1 text-[10px] text-white">
                {count}
              </span>
            ) : null}
          </Link>
          <Link
            href={accountHref}
            className={`hidden sm:inline ${navLinkClass(
              session
                ? session.role === "admin"
                  ? pathname === "/admin" || pathname.startsWith("/admin/")
                  : pathname === "/dashboard" ||
                    pathname.startsWith("/settings")
                : accountActive,
            )}`}
            aria-current={
              session
                ? session.role === "admin"
                  ? pathname === "/admin" || pathname.startsWith("/admin/")
                    ? "page"
                    : undefined
                  : pathname === "/dashboard" ||
                      pathname.startsWith("/settings")
                    ? "page"
                    : undefined
                : accountActive
                  ? "page"
                  : undefined
            }
          >
            {session?.role === "admin" ? "Admin" : "Account"}
          </Link>
        </nav>
      </div>
    </header>
  );
}