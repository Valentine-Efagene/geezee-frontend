import type { CreateRefundBody, RefundContext } from "./admin-finance";
import type { ReturnRules } from "./store-settings";

/** What to do about the product price. Nothing goes back until the admin picks something other than "none". */
export type ProductRefund = "none" | "less_restocking" | "full" | "amount";

export type RefundChoice = {
  product: ProductRefund;
  /** As typed. Used only for "less_restocking". */
  restockingPercent: string;
  /** As typed. Used only for "amount". */
  productNaira: string;
  includeShipping: boolean;
};

export type RefundPlan = {
  productKobo: number;
  withheldKobo: number;
  shippingKobo: number;
  totalKobo: number;
  body: CreateRefundBody;
};

/**
 * The shop's fee, when it has one. Empty once part of the product price is back: what is left may be a fee
 * already kept.
 */
export function suggestedPercent(ctx: RefundContext, rules: ReturnRules | null): string {
  const percent = rules?.restockingPercent ?? 0;
  return percent > 0 && ctx.productRemainingKobo === ctx.subtotalKobo ? String(percent) : "";
}

/** A typed number of 0 or more. Null when it is blank or not one. */
function typedNumber(text: string): number | null {
  const value = text.trim() ? Number(text.trim().replace(/,/g, "")) : NaN;
  return Number.isFinite(value) && value >= 0 ? value : null;
}

/** What will be refunded and the request that does it, or why it cannot be sent. */
export function planRefund(ctx: RefundContext, choice: RefundChoice): RefundPlan | { error: string } {
  const shippingKobo = choice.includeShipping ? ctx.shippingRemainingKobo : 0;
  const remaining = ctx.productRemainingKobo;
  let productKobo = 0;
  let withheldKobo = 0;
  let percent: number | null = null;

  if (choice.product === "less_restocking") {
    percent = typedNumber(choice.restockingPercent);
    if (percent === null || percent > 100) {
      return { error: "Enter a restocking % from 0 to 100, or choose the full remaining product." };
    }
    // The same sum and rounding as the API's RefundSplitCalculator.
    withheldKobo = Math.floor((remaining * percent) / 100);
    productKobo = remaining - withheldKobo;
  } else if (choice.product === "full") {
    productKobo = remaining;
  } else if (choice.product === "amount") {
    const naira = typedNumber(choice.productNaira);
    if (!naira) return { error: "Enter the product amount to refund." };
    productKobo = Math.round(naira * 100);
    if (productKobo > remaining) {
      return { error: "That is more than what is left of the product price." };
    }
  }

  const totalKobo = productKobo + shippingKobo;
  if (totalKobo <= 0) {
    return {
      error:
        choice.product === "none" && !choice.includeShipping
          ? "Choose a product refund, or include shipping."
          : "There is nothing to refund with these choices.",
    };
  }
  return {
    productKobo,
    withheldKobo,
    shippingKobo,
    totalKobo,
    body:
      percent === null
        ? { orderId: ctx.orderId, productRefundKobo: productKobo, shippingRefundKobo: shippingKobo }
        : { orderId: ctx.orderId, productDeductionPercent: percent, shippingRefundKobo: shippingKobo },
  };
}
