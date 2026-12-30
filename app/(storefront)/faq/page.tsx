import type { Metadata } from "next";
import { StorefrontStaticPage } from "@/components/storefront-static-page";
import { STATIC_PAGES } from "@/lib/static-pages";

const page = STATIC_PAGES.faq!;

export const metadata: Metadata = {
  title: page.title,
  description: page.lead,
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return <StorefrontStaticPage page={page} />;
}
