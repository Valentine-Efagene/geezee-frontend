import type { Metadata } from "next";

export const metadata: Metadata = { title: "Payment plans" };

export default function AdminPaymentPlansLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
