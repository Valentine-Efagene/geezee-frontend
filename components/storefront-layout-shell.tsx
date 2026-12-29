"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AnnouncementBar } from "@/components/announcement-bar";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { BagDrawer } from "@/components/bag/bag-drawer";
import { SearchProvider } from "@/components/search/search-provider";
import { SiteHeader } from "@/components/site-header";
import { StorefrontChromeProvider } from "@/components/storefront-chrome-context";
import { SkipLink } from "@/components/skip-link";
import { StorefrontMain } from "@/components/storefront-main";
import { StickyStorefrontChrome } from "@/components/sticky-storefront-chrome";
import { isAuthPath } from "@/lib/auth-routes";

export function StorefrontLayoutShell({
  children,
  footer,
}: {
  children: ReactNode;
  footer: ReactNode;
}) {
  const pathname = usePathname();
  const auth = isAuthPath(pathname);

  return (
    <StorefrontChromeProvider>
      <SearchProvider>
        {auth ? (
          <StorefrontMain>
            <AuthPageShell>{children}</AuthPageShell>
          </StorefrontMain>
        ) : (
          <>
            <SkipLink />
            <StickyStorefrontChrome>
              <AnnouncementBar />
              <SiteHeader />
            </StickyStorefrontChrome>
            <StorefrontMain>{children}</StorefrontMain>
            {footer}
            <BagDrawer />
          </>
        )}
      </SearchProvider>
    </StorefrontChromeProvider>
  );
}