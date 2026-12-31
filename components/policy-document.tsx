import {
  formatPolicyDate,
  POLICIES,
  shopPage,
  type Policy,
} from "@/lib/shop-pages";
import { ShopPageBody } from "@/components/shop-page-body";
import { PlainLink } from "@/components/ui/plain-link";
import { getShopContent } from "@/lib/store-settings";

export async function PolicyDocument({ policy }: { policy: Policy }) {
  const page = shopPage(await getShopContent(), policy.slug);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <header className="border-b border-stone-200 pb-8">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-stone-500">
          <PlainLink href="/policies" tone="subtle">
            Policies
          </PlainLink>
          {" · "}
          {policy.title}
        </p>
        <h1 className="mt-3 font-serif text-3xl text-stone-900 sm:text-4xl">
          {policy.title}
        </h1>
        {page ? (
          <>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              {page.summary}
            </p>
            <p className="mt-4 text-xs text-stone-500">
              Last updated {formatPolicyDate(page.updatedOn)}
            </p>
          </>
        ) : null}
      </header>

      <ShopPageBody
        page={page}
        className="mt-10 [&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:text-stone-900 [&_p]:mt-3"
      />

      <PolicyCrossLinks currentSlug={policy.slug} />
    </article>
  );
}

function PolicyCrossLinks({ currentSlug }: { currentSlug: string }) {
  const others = POLICIES.filter((p) => p.slug !== currentSlug);
  return (
    <footer className="mt-14 border-t border-stone-200 pt-8">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-stone-500">
        Other policies
      </p>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {others.map((p) => (
          <li key={p.slug}>
            <PlainLink href={`/policies/${p.slug}`} tone="default">
              {p.title}
            </PlainLink>
          </li>
        ))}
      </ul>
    </footer>
  );
}