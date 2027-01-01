"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BadgePercent,
  BookOpen,
  CalendarClock,
  FileText,
  ChevronDown,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Mail,
  Menu,
  Package,
  PackagePlus,
  Settings,
  Sparkles,
  Star,
  Store,
  Truck,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { CloseIcon } from "@/components/icons/close-icon";
import { Icon } from "@/components/icons/icon";
import { SkipLink } from "@/components/skip-link";
import { Logo } from "@/components/logo";
import { Button, linkButtonClassName } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/cn";

const topNavItems = [
  {
    href: "/admin",
    label: "Overview",
    icon: LayoutDashboard,
    match: (p: string) => p === "/admin",
  },
  {
    href: "/admin/deliveries",
    label: "Deliveries",
    icon: Truck,
    match: (p: string) => p.startsWith("/admin/deliveries"),
  },
  {
    href: "/admin/orders",
    label: "Part-paid orders",
    icon: CalendarClock,
    match: (p: string) => p === "/admin/orders",
  },
  {
    href: "/admin/to-stock",
    label: "To stock",
    icon: PackagePlus,
    match: (p: string) => p.startsWith("/admin/to-stock"),
  },
  {
    href: "/admin/payment-plans",
    label: "Payment plans",
    icon: ListChecks,
    match: (p: string) => p.startsWith("/admin/payment-plans"),
  },
  {
    href: "/admin/sales",
    label: "Sales",
    icon: BadgePercent,
    match: (p: string) => p.startsWith("/admin/sales"),
  },
  {
    href: "/admin/catalog",
    label: "Catalog",
    icon: Package,
    match: (p: string) => p.startsWith("/admin/catalog"),
  },
  {
    href: "/admin/reviews",
    label: "Reviews",
    icon: Star,
    match: (p: string) => p.startsWith("/admin/reviews"),
  },
  {
    href: "/admin/content",
    label: "Shop content",
    icon: FileText,
    match: (p: string) => p.startsWith("/admin/content"),
  },
  {
    href: "/admin/settings",
    label: "Settings",
    icon: Settings,
    match: (p: string) => p.startsWith("/admin/settings"),
  },
  {
    href: "/admin/claude",
    label: "Claude",
    icon: Sparkles,
    match: (p: string) => p.startsWith("/admin/claude"),
  },
  {
    href: "/admin/email-templates",
    label: "Email templates",
    icon: Mail,
    match: (p: string) => p.startsWith("/admin/email-templates"),
  },
  {
    href: "/admin/document-templates",
    label: "Documents",
    icon: BookOpen,
    match: (p: string) => p.startsWith("/admin/document-templates"),
  },
] as const;

const financeNavItems = [
  { href: "/admin/finance", label: "Summary", exact: true },
  { href: "/admin/finance/orders", label: "Orders" },
  { href: "/admin/finance/refunds", label: "Refunds" },
  { href: "/admin/finance/settlements", label: "Settlements" },
  { href: "/admin/finance/journal", label: "Journal" },
] as const;

type AdminNavProps = {
  pathname: string;
  sessionEmail: string | null;
  onNavigate?: () => void;
  onSignOut: () => void;
  showCloseInHeader?: boolean;
};

function FinanceChevron({ open }: { open: boolean }) {
  return (
    <Icon
      icon={ChevronDown}
      className={cn(
        "size-3 transition-transform motion-reduce:transition-none",
        open ? "rotate-180" : "",
      )}
    />
  );
}

function AdminNav({
  pathname,
  sessionEmail,
  onNavigate,
  onSignOut,
  showCloseInHeader,
}: AdminNavProps) {
  const [financeOpen, setFinanceOpen] = useState(() =>
    pathname.startsWith("/admin/finance"),
  );

  useEffect(() => {
    if (pathname.startsWith("/admin/finance")) setFinanceOpen(true);
  }, [pathname]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-stone-100 px-4 py-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              href="/admin"
              className="block"
              onClick={() => onNavigate?.()}
            >
              <Logo height={64} className="h-16 w-auto" href={null} />
            </Link>
            <p className="mt-2 text-xs font-medium uppercase tracking-wider text-stone-500">
              Admin
            </p>
          </div>
          {showCloseInHeader ? (
            <SheetClose asChild>
              <Button
                type="button"
                variant="icon"
                size="iconMd"
                aria-label="Close menu"
              >
                <CloseIcon />
              </Button>
            </SheetClose>
          ) : null}
        </div>
      </div>
      <nav className="flex flex-col gap-1 px-3 py-4" aria-label="Admin">
        {topNavItems.map(({ href, label, icon, match }) => {
          const active = match(pathname);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => onNavigate?.()}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-sm px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-stone-900 font-medium text-white"
                  : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon icon={icon} className="size-4" />
              {label}
            </Link>
          );
        })}
        <div className="mt-2 px-3 pt-2">
          <button
            type="button"
            className="flex min-h-11 w-full items-center justify-between rounded-sm px-3 py-1.5 text-left text-xs font-medium uppercase tracking-wider text-stone-500 hover:text-stone-900"
            aria-expanded={financeOpen}
            onClick={() => setFinanceOpen((v) => !v)}
          >
            <span className="inline-flex items-center gap-2">
              <Icon icon={Wallet} className="size-3.5" />
              Finance
            </span>
            <FinanceChevron open={financeOpen} />
          </button>
          {financeOpen ? (
            <div className="mt-1 flex flex-col gap-0.5">
              {financeNavItems.map(({ href, label, ...rest }) => {
                const exact = "exact" in rest && rest.exact;
                const active = exact
                  ? pathname === href
                  : pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => onNavigate?.()}
                    className={cn(
                      "flex min-h-11 items-center rounded-sm px-3 py-1.5 text-sm transition-colors",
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
            </div>
          ) : null}
        </div>
      </nav>
      <div className="mt-auto border-t border-stone-100 p-4">
        <div className="flex items-center gap-2">
          {sessionEmail ? (
            <p
              className="min-w-0 truncate text-xs text-stone-500"
              title={sessionEmail}
            >
              {sessionEmail}
            </p>
          ) : null}
          <Link
            href="/shop"
            className={linkButtonClassName({
              variant: "icon",
              size: "iconMd",
              className: "ml-auto shrink-0",
            })}
            aria-label="View storefront"
            title="View storefront"
            onClick={() => onNavigate?.()}
          >
            <Icon icon={Store} className="size-5" />
          </Link>
        </div>
        <div className="mt-3 flex flex-col gap-2 text-sm">
          <Link
            href="/settings/security"
            className="inline-flex min-h-11 items-center text-stone-600 hover:text-stone-900"
            onClick={() => onNavigate?.()}
          >
            Security
          </Link>
          <button
            type="button"
            onClick={() => {
              onSignOut();
              onNavigate?.();
            }}
            className="inline-flex min-h-11 items-center gap-2 text-left text-stone-500 hover:text-stone-800"
          >
            <Icon icon={LogOut} className="size-4" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, signOut } = useAuth();
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  const activePage =
    financeNavItems.find((item) =>
      "exact" in item && item.exact
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`),
    )?.label ??
    topNavItems.find((item) => item.match(pathname))?.label ??
    (pathname.startsWith("/admin/orders") ? "Orders" : "Admin");

  function handleSignOut() {
    signOut();
    router.push("/login");
  }

  const navProps: AdminNavProps = {
    pathname,
    sessionEmail: session?.email ?? null,
    onSignOut: handleSignOut,
  };

  return (
    <div className="flex min-h-[calc(100vh-0px)] flex-col overflow-x-clip bg-stone-100 md:flex-row">
      <SkipLink />
      <aside className="hidden w-60 shrink-0 flex-col border-r border-stone-200 bg-white md:flex md:min-h-[calc(100vh-0px)]">
        <AdminNav {...navProps} />
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3 md:hidden">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
              {activePage}
            </p>
            <Link href="/admin" className="mt-0.5 inline-block">
              <Logo height={44} className="h-11 w-auto" href={null} />
            </Link>
          </div>
          <Button
            type="button"
            variant="icon"
            size="iconMd"
            aria-label="Open admin menu"
            aria-expanded={navOpen}
            onClick={() => setNavOpen(true)}
          >
            <Icon icon={Menu} className="size-5" />
          </Button>
        </header>

        <Sheet open={navOpen} onOpenChange={setNavOpen}>
          <SheetContent side="left" className="w-[min(100%,18rem)] p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Admin navigation</SheetTitle>
              <SheetDescription>
                Links to admin sections and account actions
              </SheetDescription>
            </SheetHeader>
            <div className="flex h-full min-h-0 flex-col">
              <AdminNav
                {...navProps}
                onNavigate={() => setNavOpen(false)}
                showCloseInHeader
              />
            </div>
          </SheetContent>
        </Sheet>

        <main id="main" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none overflow-x-auto overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}