import { StorefrontLayoutShell } from "@/components/storefront-layout-shell";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StorefrontLayoutShell>{children}</StorefrontLayoutShell>;
}