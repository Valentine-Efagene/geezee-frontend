import Link from "next/link";
import { linkButtonClassName } from "@/components/ui/button";

export default function StorefrontNotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-500">
        404
      </p>
      <h1 className="mt-2 font-serif text-3xl text-stone-900">Page not found</h1>
      <p className="mt-3 text-sm text-stone-600">
        This link may be outdated or the page was moved.
      </p>
      <Link
        href="/shop"
        className={`${linkButtonClassName({ variant: "primary" })} mt-8 inline-flex`}
      >
        Go to shop
      </Link>
    </div>
  );
}