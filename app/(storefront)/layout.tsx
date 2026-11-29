import { StorefrontLayoutShell } from "@/components/storefront-layout-shell";
import { SiteFooter } from "@/components/site-footer";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StorefrontLayoutShell footer={<SiteFooter />}>{children}</StorefrontLayoutShell>
  );
}