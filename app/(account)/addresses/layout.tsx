import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = privatePageMetadata("Addresses");

export default function AddressesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
