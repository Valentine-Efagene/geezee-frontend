import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = privatePageMetadata("Security");

export default function SecurityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
