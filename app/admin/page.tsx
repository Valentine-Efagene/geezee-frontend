import Link from "next/link";
import { linkButtonClassName } from "@/components/ui/button";

export default function AdminHomePage() {
  return (
  <>
      <h1 className="font-serif text-2xl text-stone-900">Admin</h1>
      <p className="mt-2 text-sm text-stone-600">
        Catalog, emails, and printable documents.
      </p>
      <ul className="mt-8 space-y-3">
        <li>
          <Link
            href="/admin/catalog"
            className={linkButtonClassName({
              variant: "secondary",
              className: "w-full sm:w-auto",
            })}
          >
            Product catalog
          </Link>
        </li>
        <li>
          <Link
            href="/admin/email-templates"
            className={linkButtonClassName({
              variant: "secondary",
              className: "w-full sm:w-auto",
            })}
          >
            Email templates
          </Link>
        </li>
        <li>
          <Link
            href="/admin/finance"
            className={linkButtonClassName({
              variant: "secondary",
              className: "w-full sm:w-auto",
            })}
          >
            Finance &amp; ledger
          </Link>
        </li>
        <li>
          <Link
            href="/admin/document-templates"
            className={linkButtonClassName({
              variant: "secondary",
              className: "w-full sm:w-auto",
            })}
          >
            Document templates
          </Link>
        </li>
      </ul>
    </>
  );
}