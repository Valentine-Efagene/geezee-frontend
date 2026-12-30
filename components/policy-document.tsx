import {
  formatPolicyDate,
  POLICIES,
  type PolicyDoc,
} from "@/lib/policies";
import { PlainLink } from "@/components/ui/plain-link";
import { businessDays } from "@/lib/delivery-times";
import { getStoreContact } from "@/lib/store-settings";

export async function PolicyDocument({ policy }: { policy: PolicyDoc }) {
  const { deliveryTimes } = await getStoreContact();
  const times = deliveryTimes.length
    ? deliveryTimes.map((t) => `${t.label}: about ${businessDays(t)}`)
    : ["The time for your state is shown at checkout"];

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
        <p className="mt-3 text-sm leading-relaxed text-stone-600">
          {policy.summary}
        </p>
        <p className="mt-4 text-xs text-stone-500">
          Last updated {formatPolicyDate(policy.updated)}
        </p>
      </header>

      <div className="mt-10 space-y-10">
        {policy.sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-serif text-xl text-stone-900">{section.title}</h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-stone-700">
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {section.bullets?.length || section.showDeliveryTimes ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-700">
                {(section.bullets ?? times).map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>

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