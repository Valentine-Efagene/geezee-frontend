import type { Metadata } from "next";
import Link from "next/link";
import { POLICIES, shopPage } from "@/lib/shop-pages";
import { getShopContent } from "@/lib/store-settings";
import { plainLinkClassName } from "@/lib/plain-link";

export const metadata: Metadata = {
  title: "Policies",
  description:
    "Shipping, returns, privacy, and terms for shopping Geezee Hairs in Nigeria.",
};

export default async function PoliciesIndexPage() {
  const content = await getShopContent();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-stone-500">
          Help
        </p>
        <h1 className="mt-3 font-serif text-3xl text-stone-900 sm:text-4xl">
          Policies
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-600">
          Straight answers on delivery, returns, privacy, and how our shop works —
          so you can buy with confidence.
        </p>
      </header>

      <ul className="mt-10 divide-y divide-stone-200 border-y border-stone-200">
        {POLICIES.map((policy) => (
          <li key={policy.slug}>
            <Link
              href={`/policies/${policy.slug}`}
              className="block py-6 transition-colors hover:bg-stone-50/80"
            >
              <h2 className="font-serif text-lg font-bold text-stone-900">{policy.title}</h2>
              <p className="mt-1 text-sm text-stone-600">{shopPage(content, policy.slug)?.summary}</p>
              <span
                className={plainLinkClassName({
                  tone: "default",
                  size: "md",
                  className: "mt-2 inline-block",
                })}
              >
                Read policy
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}