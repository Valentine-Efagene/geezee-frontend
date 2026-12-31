"use client";

import { ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons/icon";
import { CurrencyNotice } from "@/components/currency-notice";
import { DisplayPrice } from "@/components/display-price";
import { PlainLink } from "@/components/ui/plain-link";
import { plainLinkClassName } from "@/lib/plain-link";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { EmptyState } from "@/components/empty-state";
import { cartSubtotalKobo } from "@/lib/cart";
import { cn } from "@/lib/cn";
type Props = {
  /** Compact layout for the sidesheet header area */
  variant?: "drawer" | "page";
  onClose?: () => void;
};

export function BagPanel({ variant = "drawer", onClose }: Props) {
  const { lines, setQuantity } = useCart();
  const router = useRouter();
  const subtotal = cartSubtotalKobo(lines);

  if (lines.length === 0) {
    return (
      <EmptyState
        compact={false}
        framed={variant === "page"}
        className={cn(
          variant === "page" ? "mt-8" : "flex-1 px-6",
        )}
        icon={ShoppingBag}
        title="Your bag is empty"
        description="Find something you love in the collection."
        action={{
          label: "Shop now",
          onClick: () => {
            onClose?.();
            router.push("/shop");
          },
        }}
      />
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ul
        className={
          variant === "page"
            ? "mt-8 divide-y divide-stone-200"
            : "flex-1 divide-y divide-stone-200 overflow-y-auto px-5 sm:px-6"
        }
      >
        {lines.map((line) => (
          <li
            key={line.variantId}
            className={
              variant === "drawer" ? "flex gap-4 py-6 sm:gap-5" : "flex gap-3 py-5"
            }
          >
            <div
              className={
                variant === "drawer"
                  ? "relative h-28 w-[4.5rem] shrink-0 overflow-hidden rounded-sm bg-stone-100 sm:h-32 sm:w-24"
                  : "relative h-20 w-16 shrink-0 overflow-hidden rounded-sm bg-stone-100"
              }
            >
              {line.imageUrl ? (
                <Image
                  src={line.imageUrl}
                  alt=""
                  fill
                  className="object-cover"
                  sizes={variant === "drawer" ? "96px" : "64px"}
                />
              ) : null}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex flex-wrap items-start justify-between gap-x-3">
                <Link
                  href={`/products/${line.slug}`}
                  className={
                    variant === "drawer"
                      ? "flex-1 text-base font-medium leading-snug text-stone-900"
                      : "flex-1 text-sm font-medium text-stone-900"
                  }
                  onClick={() => onClose?.()}
                >
                  {line.name}
                </Link>
                <p
                  className={
                    variant === "drawer"
                      ? "ml-auto shrink-0 text-base font-medium text-stone-900"
                      : "ml-auto shrink-0 text-sm font-medium text-stone-900"
                  }
                >
                  <DisplayPrice
                    kobo={line.priceKobo * line.quantity}
                    was={line.wasPriceKobo ? line.wasPriceKobo * line.quantity : null}
                  />
                </p>
              </div>
              <p
                className={
                  variant === "drawer"
                    ? "mt-1 text-sm text-stone-500"
                    : "mt-0.5 text-xs text-stone-500"
                }
              >
                {line.variantLabel}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <NumberField
                  variant="plain"
                  size="sm"
                  value={line.quantity}
                  min={1}
                  max={line.maxQuantity}
                  aria-label={`Quantity for ${line.name}`}
                  onValueChange={(qty) => setQuantity(line.variantId, qty)}
                />
                <button
                  type="button"
                  className={plainLinkClassName({
                    tone: "subtle",
                    size: "xs",
                    className: "inline-flex min-h-11 items-center gap-1.5",
                  })}
                  onClick={() => setQuantity(line.variantId, 0)}
                >
                  <Icon icon={Trash2} className="size-3.5" />
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div
        className={
          variant === "page"
            ? "mt-8 border-t border-stone-200 pt-6"
            : "shrink-0 border-t border-stone-200 bg-[#faf8f5] px-5 py-6 sm:px-6"
        }
      >
        <div
          className={
            variant === "drawer"
              ? "flex justify-between text-base"
              : "flex justify-between text-sm"
          }
        >
          <span
            className={
              variant === "drawer"
                ? "font-medium text-stone-800"
                : "text-stone-600"
            }
          >
            Subtotal
          </span>
          <span
            className={
              variant === "drawer"
                ? "text-lg font-medium text-stone-900"
                : "font-medium text-stone-900"
            }
          >
            <DisplayPrice kobo={subtotal} />
          </span>
        </div>
        {variant === "drawer" ? <CurrencyNotice className="mt-3" /> : null}
        <Button
          type="button"
          fullWidth
          className={variant === "drawer" ? "mt-5 py-3.5 text-base" : "mt-4"}
          onClick={() => {
            onClose?.();
            router.push("/checkout");
          }}
        >
          Checkout with Paystack
        </Button>
        {variant === "drawer" ? (
          <PlainLink
            href="/cart"
            tone="muted"
            className="mt-4 block text-center"
            onClick={() => onClose?.()}
          >
            View full bag
          </PlainLink>
        ) : null}
      </div>
    </div>
  );
}