import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = privatePageMetadata("Reset password");

export default function ForgotPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
