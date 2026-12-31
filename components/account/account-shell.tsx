"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Settings,
  User,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Icon } from "@/components/icons/icon";
import { SkipLink } from "@/components/skip-link";
import { Logo } from "@/components/logo";
import { buttonClassName } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const accountLinks = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: LayoutDashboard,
    match: (p: string) => p === "/dashboard",
  },
  {
    href: "/dashboard#orders",
    label: "Orders",
    icon: Package,
    match: () => false,
  },
  {
    href: "/wishlist",
    label: "Wishlist",
    icon: Heart,
    match: () => false,
  },
  {
    href: "/profile",
    label: "Profile",
    icon: User,
    match: (p: string) => p === "/profile",
  },
  {
    href: "/addresses",
    label: "Addresses",
    icon: MapPin,
    match: (p: string) => p.startsWith("/addresses"),
  },
  {
    href: "/settings/security",
    label: "Security",
    icon: Settings,
    match: (p: string) => p.startsWith("/settings"),
  },
] as const;

export function AccountShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { authReady, session, signOut } = useAuth();

  useEffect(() => {
    if (!authReady) return;
    if (session?.role === "admin" && pathname === "/dashboard") {
      router.replace("/admin");
    }
  }, [authReady, session?.role, pathname, router]);

  return (
    <div className="flex min-h-[calc(100vh-0px)] flex-col bg-[#faf8f5]">
      <SkipLink />
      <header className="border-b border-stone-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:h-18">
          <Logo height={56} className="h-12 w-auto sm:h-14" href="/shop" />
          <div className="flex items-center gap-3 text-sm">
            <Link
              href="/shop"
              className="font-medium text-stone-600 hover:text-stone-900"
            >
              Shop
            </Link>
            {session ? (
              <button
                type="button"
                onClick={() => {
                  signOut();
                  router.push("/login");
                }}
                className={buttonClassName({
                  variant: "ghost",
                  size: "sm",
                  className: "text-stone-600",
                })}
              >
                <Icon icon={LogOut} className="mr-1.5 size-4" />
                Sign out
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 sm:flex-row sm:py-10">
        <aside className="sm:w-48 sm:shrink-0">
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Your account
          </p>
          <nav className="mt-3 flex flex-wrap gap-2 sm:flex-col sm:gap-0.5" aria-label="Account">
            {accountLinks.map(({ href, label, icon, match }) => {
              const active = match(pathname);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-sm px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-200"
                      : "text-stone-600 hover:bg-white/60 hover:text-stone-900",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon icon={icon} className="size-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main id="main" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">{children}</main>
      </div>
    </div>
  );
}