import {
  helpPageMetadata,
  StorefrontStaticPage,
} from "@/components/storefront-static-page";

export const generateMetadata = () => helpPageMetadata("faq");

export default function FaqPage() {
  return <StorefrontStaticPage slug="faq" />;
}
