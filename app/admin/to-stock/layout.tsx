import type { Metadata } from "next";

export const metadata: Metadata = { title: "To stock" };

export default function AdminToStockLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
