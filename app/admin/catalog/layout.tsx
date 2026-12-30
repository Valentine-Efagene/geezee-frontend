import type { Metadata } from "next";

export const metadata: Metadata = { title: "Catalog" };

export default function AdminCatalogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
