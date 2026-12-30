import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = privatePageMetadata("Your account");

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
