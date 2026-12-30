import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Icon } from "@/components/icons/icon";
import { HELP_PAGES, POLICIES } from "@/lib/shop-pages";

const groups = [
  {
    title: "Home page",
    links: [{ href: "/admin/content/textures", label: "Texture tiles" }],
  },
  {
    title: "Pages",
    links: HELP_PAGES.map((p) => ({ href: `/admin/content/${p.slug}`, label: p.title })),
  },
  {
    title: "Policies",
    links: POLICIES.map((p) => ({ href: `/admin/content/${p.slug}`, label: p.title })),
  },
  {
    title: "Product pages",
    links: [{ href: "/admin/settings#size-guide-heading", label: "Length, density and cap size guide" }],
  },
];

export default function AdminContentIndexPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header>
        <h1 className="font-serif text-2xl text-stone-900">Shop content</h1>
        <p className="mt-2 text-sm text-stone-600">
          The words and pictures shoppers see.
        </p>
      </header>
      {groups.map((group) => (
        <section key={group.title}>
          <h2 className="text-xs font-medium uppercase tracking-wider text-stone-500">
            {group.title}
          </h2>
          <ul className="mt-2 divide-y divide-stone-200 border border-stone-200 bg-white text-sm">
            {group.links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex min-h-11 items-center justify-between gap-3 px-4 py-2 text-stone-800 hover:bg-stone-50"
                >
                  {link.label}
                  <Icon icon={ChevronRight} className="size-4 text-stone-400" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
