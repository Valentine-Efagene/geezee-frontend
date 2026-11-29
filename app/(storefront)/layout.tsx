import { AnnouncementBar } from "@/components/announcement-bar";
import { BagDrawer } from "@/components/bag/bag-drawer";
import { SearchProvider } from "@/components/search/search-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StorefrontChromeProvider } from "@/components/storefront-chrome-context";
import { StorefrontMain } from "@/components/storefront-main";
import { StickyStorefrontChrome } from "@/components/sticky-storefront-chrome";
import { WhatsAppFloat } from "@/components/whatsapp-float";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StorefrontChromeProvider>
      <SearchProvider>
        <StickyStorefrontChrome>
          <AnnouncementBar />
          <SiteHeader />
        </StickyStorefrontChrome>
        <StorefrontMain>{children}</StorefrontMain>
        <SiteFooter />
        <BagDrawer />
        <WhatsAppFloat />
      </SearchProvider>
    </StorefrontChromeProvider>
  );
}