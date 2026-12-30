import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = privatePageMetadata("Create account");

export default function SignupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
