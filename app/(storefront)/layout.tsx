import { Suspense } from "react";
import { StorefrontLayoutShell } from "@/components/storefront-layout-shell";
import { SiteFooter } from "@/components/site-footer";
import { WhatsAppFloat } from "@/components/whatsapp-float";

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