import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = privatePageMetadata("Sign in");

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
