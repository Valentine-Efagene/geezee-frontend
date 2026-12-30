import { PlainLink } from "@/components/ui/plain-link";
import type { StaticPage } from "@/lib/static-pages";

export function StorefrontStaticPage({ page }: { page: StaticPage }) {
  return (
    <article className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <h1 className="font-serif text-3xl text-stone-900">{page.title}</h1>
      <p className="mt-3 text-sm text-stone-600">{page.lead}</p>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-stone-700">
        {page.sections.map((section, i) => (
          <section key={i}>
            {section.heading ? (
              <h2 className="font-medium text-stone-900">{section.heading}</h2>
            ) : null}
            <p className={section.heading ? "mt-2" : undefined}>{section.body}
              {section.link ? (
                <>
                  {" "}
                  <PlainLink href={section.link.href} tone="default">
                    {section.link.label}
                  </PlainLink>
                </>
              ) : null}
            </p>
          </section>
        ))}
      </div>
      <p className="mt-8 text-sm text-stone-600">
        Questions?{" "}
        <PlainLink href="/contact" tone="default">
          Contact us
        </PlainLink>
      </p>
    </article>
  );
}