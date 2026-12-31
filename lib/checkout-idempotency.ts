import type { CartLine } from "@/lib/cart";
import { isExpiredLinkKey } from "@/lib/order-link";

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

/** The order this tab last left unpaid. A changed bag replaces it, so it does not hold pieces against itself. */
export function unpaidCheckout() {
  const pending = readPendingCheckout();
  return pending?.lines
    ? {
        previousOrderId: pending.orderId,
        previousPaymentAccessToken: pending.paymentAccessToken,
      }
    : {};
}

/** So the confirmation page can open an order paid for later, as it does one paid for at checkout. */
export function rememberResumedCheckout(orderId: string, token: string) {
  if (readPendingCheckout()?.orderId === orderId) return;
  savePendingCheckout({ orderId, phone: "", paymentAccessToken: token });
}

const PAID_KEY = "geezee_paid_so_far_";

/** Kept while the buyer is at Paystack, so the page they come back to can tell when their new payment arrives. */
export const rememberPaidSoFar = (orderId: string, paidKobo: number) =>
  sessionStorage.setItem(PAID_KEY + orderId, String(paidKobo));

export const paidSoFar = (orderId: string) =>
  Number(sessionStorage.getItem(PAID_KEY + orderId) ?? 0);

const LINK_KEY = "geezee_order_key_";
const PHONE_KEY = "geezee_order_phone_";
const shortNumber = (orderNumber: string) =>
  orderNumber.trim().replace(/^#/, "").toUpperCase();

/** Emailed links carry the token after the #. Keeps it for this tab and takes it out of the address bar. */
export function keepLinkToken(orderNumber: string) {
  const token = linkToken();
  if (!token) return;
  sessionStorage.setItem(LINK_KEY + shortNumber(orderNumber), token);
  window.history.replaceState(
    window.history.state,
    "",
    window.location.pathname + window.location.search,
  );
}

const linkToken = () =>
  new URLSearchParams(window.location.hash.slice(1)).get("key") ?? "";

/** What the confirmation page was opened with, so tracking opens the same order without asking again. */
export function rememberOrderAccess(
  orderNumber: string,
  { trackingKey, phone }: { trackingKey?: string | null; phone?: string },
) {
  if (trackingKey) {
    sessionStorage.setItem(LINK_KEY + shortNumber(orderNumber), trackingKey);
  } else if (phone) {
    sessionStorage.setItem(PHONE_KEY + shortNumber(orderNumber), phone);
  }
}

export const orderPhoneFor = (orderNumber: string) =>
  sessionStorage.getItem(PHONE_KEY + shortNumber(orderNumber)) ?? "";

const linkKeyFor = (orderNumber: string) =>
  linkToken() ||
  (sessionStorage.getItem(LINK_KEY + shortNumber(orderNumber)) ?? "");

export const hasExpiredLink = (orderNumber: string) =>
  isExpiredLinkKey(linkKeyFor(orderNumber));

/**
 * What opens an order placed in this tab or opened from its email, by its short number. The link key comes first: only
 * it shows the delivery code.
 */
export function checkoutTokenFor(orderNumber: string): string {
  const key = linkKeyFor(orderNumber);
  if (key && !isExpiredLinkKey(key)) return key;
  const pending = readPendingCheckout();
  const number = shortNumber(orderNumber).toLowerCase();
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
