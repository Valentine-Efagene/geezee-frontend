"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/cn";

const navItems = [
  {
    href: "/admin",
    label: "Overview",
    match: (p: string) => p === "/admin",
  },
  {
    href: "/admin/catalog",
    label: "Catalog",
    match: (p: string) => p.startsWith("/admin/catalog"),
  },
  {
    href: "/admin/email-templates",
    label: "Email templates",
    match: (p: string) => p.startsWith("/admin/email-templates"),
  },
  {
    href: "/admin/finance",
    label: "Finance",
    match: (p: string) => p.startsWith("/admin/finance"),
  },
  {
    href: "/admin/document-templates",
    label: "Documents",
    match: (p: string) => p.startsWith("/admin/document-templates"),
  },
] as const;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, signOut } = useAuth();

  return (
    <div className="flex min-h-[calc(100vh-0px)] bg-stone-100">
      <aside className="flex w-full flex-col border-b border-stone-200 bg-white md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <div className="border-b border-stone-100 px-4 py-5">
          <Link href="/admin" className="block">
            <Logo height={28} className="h-7 w-auto" />
          </Link>
          <p className="mt-2 text-xs font-medium uppercase tracking-wider text-stone-500">
            Admin
          </p>
        </div>
        <nav
          className="flex gap-1 overflow-x-auto px-2 py-3 md:flex-col md:overflow-visible md:px-3 md:py-4"
          aria-label="Admin"
        >
          {navItems.map(({ href, label, match }) => {
            const active = match(pathname);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "shrink-0 rounded-sm px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-stone-900 font-medium text-white"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
                )}
                aria-current={active ? "page" : undefined}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto hidden border-t border-stone-100 p-4 md:block">
          {session ? (
            <p className="truncate text-xs text-stone-500" title={session.email}>
              {session.email}
            </p>
          ) : null}
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <Link
              href="/shop"
              className="text-stone-600 hover:text-stone-900"
            >
              View storefront
            </Link>
            <Link
              href="/settings/password"
              className="text-stone-600 hover:text-stone-900"
            >
              Change password
            </Link>
            <button
              type="button"
              onClick={() => {
                signOut();
                router.push("/login");
              }}
              className="text-left text-stone-500 hover:text-stone-800"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-stone-200 bg-[#faf8f5] px-4 py-3 md:hidden">
          <span className="text-sm font-medium text-stone-800">Geezee Admin</span>
          <Link href="/shop" className="text-sm text-stone-600">
            Storefront
          </Link>
        </header>
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}