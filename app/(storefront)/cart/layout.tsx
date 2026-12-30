import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = privatePageMetadata("Your bag");

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
