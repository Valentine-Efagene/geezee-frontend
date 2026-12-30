import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = privatePageMetadata("Checkout");

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
