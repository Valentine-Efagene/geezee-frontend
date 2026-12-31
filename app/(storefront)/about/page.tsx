import {
  helpPageMetadata,
  StorefrontStaticPage,
} from "@/components/storefront-static-page";

export const generateMetadata = () => helpPageMetadata("about");

export default function AboutPage() {
  return <StorefrontStaticPage slug="about" />;
}
