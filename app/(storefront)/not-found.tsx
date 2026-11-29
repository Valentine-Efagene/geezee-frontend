import Link from "next/link";
import { linkButtonClassName } from "@/components/ui/button";
import { PlainLink } from "@/components/ui/plain-link";

export default function StorefrontNotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-500">
        404
      </p>
      <h1 className="mt-2 font-serif text-3xl text-stone-900">Page not found</h1>
      <p className="mt-3 text-sm text-stone-600">
        This link may be outdated, or the product may have moved.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/shop"
          className={linkButtonClassName({ variant: "primary" })}
        >
          Shop all
        </Link>
        <Link
          href="/"
          className={linkButtonClassName({ variant: "secondary" })}
        >
          Home
        </Link>
      </div>
      <p className="mt-6 text-sm text-stone-500">
        <PlainLink href="/contact" tone="default">
          Contact us
        </PlainLink>
        {" · "}
        <PlainLink href="/policies" tone="default">
          Policies
        </PlainLink>
      </p>
    </div>
  );
}