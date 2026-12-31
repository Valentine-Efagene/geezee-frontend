import {
  helpPageMetadata,
  StorefrontStaticPage,
} from "@/components/storefront-static-page";

export const generateMetadata = () => helpPageMetadata("cancellations");

export default function CancellationsPage() {
  return <StorefrontStaticPage slug="cancellations" />;
}
