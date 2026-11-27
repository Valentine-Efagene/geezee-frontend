"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { formatNgn } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { cartSubtotalKobo } from "@/lib/cart";

export default function CartPage() {
  const { lines, setQuantity } = useCart();
  const subtotal = cartSubtotalKobo(lines);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Your bag</h1>
      {lines.length === 0 ? (
        <div className="mt-12 text-center">
          <p className="text-sm text-stone-600">Your bag is empty.</p>
          <Link
            href="/shop"
            className="mt-4 inline-block text-sm font-medium text-stone-900 underline"
          >
            Continue shopping
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-8 divide-y divide-stone-200">
            {lines.map((line) => (
              <li key={line.variantId} className="flex gap-4 py-6">
                <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-sm bg-stone-100">
                  {line.imageUrl ? (
                    <Image
                      src={line.imageUrl}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  ) : null}
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <Link
                      href={`/products/${line.slug}`}
                      className="font-medium text-stone-900"
                    >
                      {line.name}
                    </Link>
                    <p className="shrink-0 text-sm font-medium tabular-nums text-stone-900">
                      {formatNgn(line.priceKobo)}
                    </p>
                  </div>
                  <p className="mt-0.5 text-sm text-stone-500">
                    {line.variantLabel}
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <NumberField
                      variant="plain"
                      size="sm"
                      value={line.quantity}
                      min={1}
                      aria-label={`Quantity for ${line.name}`}
                      onValueChange={(qty) =>
                        setQuantity(line.variantId, qty)
                      }
                    />
                    <button
                      type="button"
                      className="text-sm text-stone-500 underline decoration-stone-300 underline-offset-4 transition-colors hover:text-stone-800 hover:decoration-stone-500"
                      onClick={() => setQuantity(line.variantId, 0)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 border-t border-stone-200 pt-6">
            <div className="flex justify-between text-sm">
              <span className="text-stone-600">Subtotal</span>
              <span className="font-medium text-stone-900">
                {formatNgn(subtotal)}
              </span>
            </div>
            <p className="mt-2 text-xs text-stone-500">
              Delivery calculated at checkout (coming soon).
            </p>
            <Button
              type="button"
              fullWidth
              className="mt-6"
              onClick={() => {
                window.location.href = "/checkout";
              }}
            >
              Checkout with Paystack
            </Button>
          </div>
        </>
      )}
    </div>
  );
}