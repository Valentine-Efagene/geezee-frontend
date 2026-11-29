import type { Metadata } from "next";
import Link from "next/link";
import { PlainLink } from "@/components/ui/plain-link";
import { getStoreContact } from "@/lib/store-settings";
import { STATIC_PAGES } from "@/lib/static-pages";

export const metadata: Metadata = {
  title: "Contact",
  description: STATIC_PAGES.contact!.lead,
};

export default async function ContactPage() {
  const store = await getStoreContact();
  const page = STATIC_PAGES.contact!;

  return (
    <article className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-800">
        Placeholder copy
      </p>
      <h1 className="mt-2 font-serif text-3xl text-stone-900">{page.title}</h1>
      <p className="mt-3 text-sm text-stone-600">{page.lead}</p>
      <p className="mt-6 text-sm text-stone-600">{page.sections[0]!.body}</p>

      <dl className="mt-10 space-y-4 text-sm">
        {store.whatsappUrl ? (
          <div>
            <dt className="font-medium text-stone-900">WhatsApp</dt>
            <dd className="mt-1">
              <PlainLink href={store.whatsappUrl} external>
                {store.whatsappNumber ?? "Chat on WhatsApp"}
              </PlainLink>
            </dd>
          </div>
        ) : null}
        {store.contactEmail ? (
          <div>
            <dt className="font-medium text-stone-900">Email</dt>
            <dd className="mt-1">
              <Link href={`mailto:${store.contactEmail}`} className="underline">
                {store.contactEmail}
              </Link>
            </dd>
          </div>
        ) : null}
        {store.contactPhone ? (
          <div>
            <dt className="font-medium text-stone-900">Phone</dt>
            <dd className="mt-1">
              <Link href={`tel:${store.contactPhone}`} className="underline">
                {store.contactPhone}
              </Link>
            </dd>
          </div>
        ) : null}
        {store.businessAddress ? (
          <div>
            <dt className="font-medium text-stone-900">Address</dt>
            <dd className="mt-1 text-stone-700">{store.businessAddress}</dd>
          </div>
        ) : null}
        <div>
          <dt className="font-medium text-stone-900">Social</dt>
          <dd className="mt-2 flex flex-wrap gap-3">
            {[
              ["Instagram", store.instagramUrl],
              ["TikTok", store.tiktokUrl],
              ["Facebook", store.facebookUrl],
              ["X", store.twitterUrl],
            ]
              .filter(([, url]) => url)
              .map(([label, url]) => (
                <PlainLink key={label} href={url!} external>
                  {label}
                </PlainLink>
              ))}
          </dd>
        </div>
      </dl>
    </article>
  );
}