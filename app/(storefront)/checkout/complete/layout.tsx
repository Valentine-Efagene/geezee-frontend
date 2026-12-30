import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = privatePageMetadata("Order confirmation");

export default function CheckoutCompleteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
