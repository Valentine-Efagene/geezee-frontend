import Link from "next/link";
import { cn } from "@/lib/cn";

const cards = [
  {
    href: "/admin/catalog",
    title: "Catalog",
    description: "Products, variants, media, and collections.",
  },
  {
    href: "/admin/email-templates",
    title: "Email templates",
    description: "Transactional copy for verification, reset, and orders.",
  },
  {
    href: "/admin/finance",
    title: "Finance",
    description: "Ledger, paid orders, and refunds.",
  },
  {
    href: "/admin/document-templates",
    title: "Documents",
    description: "Printable PDFs and packing slips.",
  },
] as const;

export default function AdminOverviewPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="font-serif text-2xl text-stone-900 sm:text-3xl">Overview</h1>
      <p className="mt-2 max-w-lg text-sm text-stone-600">
        Run the shop: catalog, customer emails, money movement, and printable
        documents.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <li key={card.href}>
            <Link
              href={card.href}
              className={cn(
                "block h-full rounded-sm border border-stone-200 bg-white p-5 shadow-sm shadow-stone-900/5",
                "transition hover:border-stone-300 hover:shadow-md",
              )}
            >
              <h2 className="font-medium text-stone-900">{card.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {card.description}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}