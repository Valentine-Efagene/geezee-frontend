import type { CartLine } from "@/lib/cart";

const PREFIX = "geezee_checkout_idem_";

function cartFingerprint(lines: CartLine[]): string {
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