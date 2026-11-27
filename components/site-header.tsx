"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/cart-provider";
import { useAuth } from "@/components/auth-provider";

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
    pathname.startsWith("/forgot-password/") ||
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname.startsWith("/settings/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#faf8f5]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16">
        <Link
          href="/"
          className="font-serif text-lg tracking-wide text-stone-900 sm:text-xl"
        >
          Geezee Hairs
        </Link>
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
          {session?.role === "admin" ? (
            <Link
              href="/admin"
              className={navLinkClass(
                pathname === "/admin" || pathname.startsWith("/admin/"),
              )}
            >
              Admin
            </Link>
          ) : null}
          <Link
            href="/login"
            className={`hidden sm:inline ${navLinkClass(accountActive)}`}
            aria-current={accountActive ? "page" : undefined}
          >
            Account
          </Link>
        </nav>
      </div>
    </header>
  );
}