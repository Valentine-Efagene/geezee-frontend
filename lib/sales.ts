import { ALL_BPS, parsePercent } from "./payment-plans.ts";

export type SaleState = "draft" | "scheduled" | "live" | "ended";

/** One of the two amounts is set. A null option means every option, and a null plan every way to pay. */
export type SaleRule = {
  productId: string;
  variantId: string | null;
  planId: string | null;
  percentBps: number | null;
  amountKobo: number | null;
};

/** Days such as "2026-12-30", in Lagos, both included. */
export type Sale = {
  id: string;
  name: string;
  startsOn: string;
  endsOn: string;
  state: SaleState;
  rules: SaleRule[];
};

export type SaleProduct = {
  id: string;
  name: string;
  status: string;
  imageUrl: string | null;
  options: { id: string; label: string; priceKobo: number }[];
};

export type DiscountUnit = "percent" | "amount";

/** A discount as typed, for one product or option and one way to pay. */
export type Discount = { unit: DiscountUnit; value: string };

/** Discounts by `discountKey`. */
export type Discounts = Record<string, Discount>;

export const discountKey = (
  planId: string | null,
  productId: string,
  variantId: string | null,
) => [planId ?? "", productId, variantId ?? ""].join("|");

const filled = (d?: Discount): d is Discount => Boolean(d?.value.trim());

export function toDiscounts(rules: SaleRule[]): Discounts {
  return Object.fromEntries(
    rules.map((r) => [
      discountKey(r.planId, r.productId, r.variantId),
      r.percentBps !== null
        ? { unit: "percent" as const, value: String(r.percentBps / 100) }
        : { unit: "amount" as const, value: String((r.amountKobo ?? 0) / 100) },
    ]),
  );
}

/** Null when it is not a discount: 0, 100% or more, or not a number. */
export function parseDiscount({ unit, value }: Discount) {
  if (unit === "percent") {
    const percentBps = parsePercent(value);
    return percentBps && percentBps < ALL_BPS ? { percentBps, amountKobo: null } : null;
  }
  const text = value.replaceAll(",", "").trim();
  const naira = /^\d{1,8}$/.test(text) ? Number(text) : 0;
  return naira > 0 ? { percentBps: null, amountKobo: naira * 100 } : null;
}

/** What is left to pay, in whole naira, as the API works it out. Null when nothing is. */
export function discounted(priceKobo: number, discount: Discount) {
  const parsed = parseDiscount(discount);
  if (!parsed) return null;
  const left =
    parsed.percentBps !== null
      ? Math.floor((priceKobo * (ALL_BPS - parsed.percentBps)) / ALL_BPS / 100) * 100
      : priceKobo - parsed.amountKobo;
  return left > 0 ? left : null;
}

/** The option's own discount, then its product's. For each, this way to pay comes before every way. */
export function discountFor(
  discounts: Discounts,
  planId: string | null,
  productId: string,
  variantId: string | null,
): Discount | undefined {
  return [
    discounts[discountKey(planId, productId, variantId)],
    discounts[discountKey(null, productId, variantId)],
    discounts[discountKey(planId, productId, null)],
    discounts[discountKey(null, productId, null)],
  ].find(filled);
}

/** What is wrong with each discount, by its key. */
export function discountErrors(discounts: Discounts, products: SaleProduct[]) {
  const errors: Record<string, string> = {};
  for (const [key, discount] of Object.entries(discounts)) {
    if (!filled(discount)) continue;
    const [, productId, variantId] = key.split("|");
    const options =
      products
        .find((p) => p.id === productId)
        ?.options.filter((o) => !variantId || o.id === variantId) ?? [];
    if (!parseDiscount(discount)) {
      errors[key] =
        discount.unit === "percent"
          ? "Enter a percentage between 0 and 100"
          : "Enter an amount in whole naira";
    } else if (options.some((o) => discounted(o.priceKobo, discount) === null)) {
      errors[key] = "This is as much as the price";
    }
  }
  return errors;
}

export function toRules(discounts: Discounts): SaleRule[] {
  return Object.entries(discounts).flatMap(([key, discount]) => {
    const parsed = filled(discount) ? parseDiscount(discount) : null;
    if (!parsed) return [];
    const [planId, productId, variantId] = key.split("|");
    return [
      { productId, variantId: variantId || null, planId: planId || null, ...parsed },
    ];
  });
}
