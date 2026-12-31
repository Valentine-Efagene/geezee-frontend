"use client";

import type { CartLine } from "@/lib/cart";

/** One piece, bought by itself. It is kept for this tab, apart from the bag. */
const KEY = "geezee_preorder";

export const PRE_ORDER_CHECKOUT = "/checkout?preorder=1";

const NOTHING: CartLine[] = [];
let raw: string | null = null;
let lines = NOTHING;

export function savePreOrder(line: Omit<CartLine, "quantity">) {
  sessionStorage.setItem(KEY, JSON.stringify([{ ...line, quantity: 1 }]));
}

/** The same array until it changes, for useSyncExternalStore. */
export function getPreOrderLines(): CartLine[] {
  const now = sessionStorage.getItem(KEY);
  if (now !== raw) {
    raw = now;
    try {
      lines = now ? (JSON.parse(now) as CartLine[]) : NOTHING;
    } catch {
      lines = NOTHING;
    }
  }
  return lines;
}

export const getServerPreOrderLines = () => NOTHING;

/** Nothing else on the checkout page changes it. */
export const subscribePreOrder = () => () => {};
