"use client";

import { useParams } from "next/navigation";
import { ContentLoader } from "@/components/admin/content-loader";
import { ShopPageForm } from "@/components/admin/shop-page-form";
import { EmptyState } from "@/components/empty-state";
import { HELP_PAGES, POLICIES, shopPage } from "@/lib/shop-pages";

const HINTS: Record<string, string> = {
  faq: "Make each question a heading, with its answer below.",
  returns:
    "{{messageUs}} becomes your WhatsApp link, or your email while no WhatsApp number is set. {{returnExclusions}} comes from Returns in Settings. When the restocking fee there is above 0, a sentence about it is added to the Refunds section for you, unless this page already mentions restocking. It is hidden when the fee is 0 or empty, so you don't need to write about it here.",
  "shipping-delivery":
    "Keep {{deliveryTimes}} where the delivery times should go. They are filled in for you, the same as at checkout.",
};

export default function AdminContentPage() {
  const { slug } = useParams<{ slug: string }>();
  const policy = POLICIES.find((p) => p.slug === slug);
  const known = policy ?? HELP_PAGES.find((p) => p.slug === slug);

  return (
    <ContentLoader title={known?.title ?? "Page not found"}>
      {(content) => {
        const page = known ? shopPage(content, slug) : null;
        return page ? (
          <ShopPageForm page={page} showsDate={Boolean(policy)} hint={HINTS[slug]} />
        ) : (
          <EmptyState
            title="No such page"
            description="Choose a page from Shop content."
            action={{ label: "Shop content", href: "/admin/content" }}
          />
        );
      }}
    </ContentLoader>
  );
}
