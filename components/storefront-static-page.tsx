import type { Metadata } from "next";
import { ShopPageBody } from "@/components/shop-page-body";
import { PlainLink } from "@/components/ui/plain-link";
import { HELP_PAGES, shopPage, type HelpPage } from "@/lib/shop-pages";
import { getShopContent } from "@/lib/store-settings";

const titleOf = (slug: HelpPage["slug"]) =>
  HELP_PAGES.find((p) => p.slug === slug)!.title;

export async function helpPageMetadata(slug: HelpPage["slug"]): Promise<Metadata> {
  const page = shopPage(await getShopContent(), slug);
  return {
    title: titleOf(slug),
    description: page?.summary,
    alternates: { canonical: `/${slug}` },
  };
}

export async function StorefrontStaticPage({ slug }: { slug: HelpPage["slug"] }) {
  const page = shopPage(await getShopContent(), slug);
  return (
    <article className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <h1 className="font-serif text-3xl text-stone-900">{titleOf(slug)}</h1>
      {page ? <p className="mt-3 text-sm text-stone-600">{page.summary}</p> : null}
      <ShopPageBody
        page={page}
        className="mt-8 [&_h2]:mt-6 [&_h2]:font-medium [&_h2]:text-stone-900 [&_p]:mt-2"
      />
      <p className="mt-8 text-sm text-stone-600">
        Questions?{" "}
        <PlainLink href="/contact" tone="default">
          Contact us
        </PlainLink>
      </p>
    </article>
  );
}
