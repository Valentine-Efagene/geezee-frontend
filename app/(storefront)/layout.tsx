import { Suspense } from "react";
import { StorefrontLayoutShell } from "@/components/storefront-layout-shell";
import { SiteFooter } from "@/components/site-footer";
import { WhatsAppFloat } from "@/components/whatsapp-float";

/** Footer/settings use tagged cache; keep layout ISR-aligned with store-settings. */
export const revalidate = 60;

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <StorefrontLayoutShell footer={<SiteFooter />}>
        {children}
      </StorefrontLayoutShell>
      <Suspense fallback={null}>
        <WhatsAppFloat />
      </Suspense>
    </>
  );
}