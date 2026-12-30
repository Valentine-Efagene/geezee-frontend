import type { CartLine } from "@/lib/cart";

const PREFIX = "geezee_checkout_idem_";
const PENDING_KEY = "geezee_checkout_pending";

/**
 * What this tab last sent to Paystack. `lines` is dropped once the order is settled. The token opens the order without
 * the phone, so it lives in this tab only and goes when the tab closes.
 */
type PendingCheckout = {
  orderId: string;
  phone: string;
  paymentAccessToken: string;
  lines?: CartLine[];
};

export function cartFingerprint(lines: CartLine[]): string {
  return lines
    .map((l) => `${l.variantId}:${l.quantity}`)
    .sort()
    .join("|");
}

/** Stable key per bag contents so double-submit / back-button reuse the same order. */
export function getCheckoutIdempotencyKey(lines: CartLine[]): string {
  if (typeof window === "undefined" || lines.length === 0) {
    return crypto.randomUUID();
  }
  const storageKey = `${PREFIX}${cartFingerprint(lines)}`;
  const existing = sessionStorage.getItem(storageKey);
  if (existing) return existing;
  const key = crypto.randomUUID();
  sessionStorage.setItem(storageKey, key);
  return key;
}

export function clearCheckoutIdempotencyKey(lines: CartLine[]) {
  if (typeof window === "undefined" || lines.length === 0) return;
  sessionStorage.removeItem(`${PREFIX}${cartFingerprint(lines)}`);
}

export function savePendingCheckout(pending: PendingCheckout) {
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
}

function readPendingCheckout(): PendingCheckout | null {
  try {
    return JSON.parse(
      sessionStorage.getItem(PENDING_KEY) ?? "null",
    ) as PendingCheckout | null;
  } catch {
    return null;
  }
}

/** Phone given at checkout in this tab, so the shopper is not asked for it again. */
export function pendingCheckoutPhone(): string {
  return readPendingCheckout()?.phone ?? "";
}

export function pendingCheckoutToken(): string {
  return readPendingCheckout()?.paymentAccessToken ?? "";
}

/** The token for an order placed in this tab, by its short number. */
export function checkoutTokenFor(orderNumber: string): string {
  const pending = readPendingCheckout();
  const number = orderNumber.trim().replace(/^#/, "").toLowerCase();
  return number.length === 8 && pending?.orderId.startsWith(number)
    ? (pending.paymentAccessToken ?? "")
    : "";
}

/**
 * Call when an order is settled. Forgets its checkout key, so the same bag can be ordered again, and returns
 * the lines that were sent for that order (once only).
 */
export function settlePendingCheckout(orderId: string): CartLine[] {
  const pending = readPendingCheckout();
  if (!pending?.lines || pending.orderId !== orderId) return [];
  clearCheckoutIdempotencyKey(pending.lines);
  savePendingCheckout({ ...pending, lines: undefined });
  return pending.lines;
}
