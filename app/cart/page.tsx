"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { formatNgn } from "@/lib/format";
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
                <div className="flex flex-1 flex-col">
                  <Link
                    href={`/products/${line.slug}`}
                    className="font-medium text-stone-900"
                  >
                    {line.name}
                  </Link>
                  <p className="text-sm text-stone-500">{line.variantLabel}</p>
                  <p className="mt-1 text-sm font-medium">
                    {formatNgn(line.priceKobo)}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="text-xs text-stone-500">Qty</span>
                    <NumberField
                      size="sm"
                      value={line.quantity}
                      min={1}
                      aria-label={`Quantity for ${line.name}`}
                      onValueChange={(qty) =>
                        setQuantity(line.variantId, qty)
                      }
                    />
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
            <button
              type="button"
              disabled
              className="mt-6 w-full rounded-sm bg-stone-900 py-3 text-sm font-medium text-white opacity-60"
            >
              Checkout with Paystack — soon
            </button>
          </div>
        </>
      )}
    </div>
  );
}