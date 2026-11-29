"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AnnouncementBar } from "@/components/announcement-bar";
import { AuthMinimalChrome } from "@/components/auth/auth-minimal-chrome";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { BagDrawer } from "@/components/bag/bag-drawer";
import { SearchProvider } from "@/components/search/search-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StorefrontChromeProvider } from "@/components/storefront-chrome-context";
import { StorefrontMain } from "@/components/storefront-main";
import { StickyStorefrontChrome } from "@/components/sticky-storefront-chrome";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { isAuthPath } from "@/lib/auth-routes";

export function StorefrontLayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const auth = isAuthPath(pathname);

  return (
    <StorefrontChromeProvider>
      <SearchProvider>
        {auth ? (
          <>
            <AuthMinimalChrome />
            <StorefrontMain>
              <AuthPageShell>{children}</AuthPageShell>
            </StorefrontMain>
          </>
        ) : (
          <>
            <StickyStorefrontChrome>
              <AnnouncementBar />
              <SiteHeader />
            </StickyStorefrontChrome>
            <StorefrontMain>{children}</StorefrontMain>
            <SiteFooter />
            <BagDrawer />
            <WhatsAppFloat />
          </>
        )}
      </SearchProvider>
    </StorefrontChromeProvider>
  );
}