import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = privatePageMetadata("Change password");

export default function PasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
