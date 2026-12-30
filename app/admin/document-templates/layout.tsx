import type { Metadata } from "next";

export const metadata: Metadata = { title: "Documents" };

export default function AdminDocumentTemplatesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
