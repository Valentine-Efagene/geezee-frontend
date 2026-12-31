import Image from "next/image";
import { PlainLink } from "@/components/ui/plain-link";
import type { CartLine } from "@/lib/cart";
import { cn } from "@/lib/cn";
import { formatNgn } from "@/lib/format";

/** What is being paid for, in naira whatever currency the shopper browses in. */
export function CheckoutSummary({
  lines,
  className,
}: {
  lines: CartLine[];
  className?: string;
}) {
  return (
    <section
      aria-labelledby="summary-heading"
      className={cn("border border-stone-200 bg-white p-5", className)}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="summary-heading" className="font-medium text-stone-900">
          Order summary
        </h2>
        <PlainLink href="/cart" tone="muted">
          Edit bag
        </PlainLink>
      </div>
      <ul className="mt-4 space-y-4">
        {lines.map((line) => (
          <li key={line.variantId} className="flex flex-wrap gap-4 text-sm">
            <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-stone-100">
              {line.imageUrl ? (
                <Image
                  src={line.imageUrl}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              ) : null}
            </div>
            <div className="flex-1">
              <p className="font-medium text-stone-900">{line.name}</p>
              <p className="mt-0.5 text-stone-600">{line.variantLabel}</p>
              <p className="mt-0.5 text-stone-600">Quantity: {line.quantity}</p>
            </div>
            <p className="ml-auto shrink-0 font-medium tabular-nums text-stone-900">
              {formatNgn(line.priceKobo * line.quantity)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
