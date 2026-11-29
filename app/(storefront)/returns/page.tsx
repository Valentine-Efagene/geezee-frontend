import type { Metadata } from "next";
import { StorefrontStaticPage } from "@/components/storefront-static-page";
import { STATIC_PAGES } from "@/lib/static-pages";

const page = STATIC_PAGES.returns!;

export const metadata: Metadata = {
  title: page.title,
  description: page.lead,
};

export default function ReturnsPage() {
  return <StorefrontStaticPage page={page} />;
}