"use client";

export type CartLine = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  variantLabel: string;
  priceKobo: number;
  /** The usual price, when it was added in a sale. */
  wasPriceKobo?: number | null;
  quantity: number;
  /** Stock when it was added. The API has the final say at checkout. */
  maxQuantity?: number;
  imageUrl: string | null;
};

const CART_KEY = "geezee_cart";

/** Stable empty cart for SSR / getServerSnapshot (must not be a fresh [] each call). */
const EMPTY_CART: CartLine[] = [];

const cartListeners = new Set<() => void>();

let snapshot: CartLine[] = EMPTY_CART;
let snapshotRaw: string | null = null;

function isBrowser() {
  return typeof window !== "undefined";
}

function readRaw(): string | null {
  if (!isBrowser()) return null;
  try {
    return localStorage.getItem(CART_KEY);
  } catch {
    return null;
  }
}

function syncSnapshotFromStorage() {
  const raw = readRaw();
  if (raw === snapshotRaw) return;
  snapshotRaw = raw;
  if (!raw) {
    snapshot = EMPTY_CART;
    return;
  }
  try {
    snapshot = JSON.parse(raw) as CartLine[];
  } catch {
    snapshot = EMPTY_CART;
    snapshotRaw = null;
  }
}

/** Cached snapshot for useSyncExternalStore (client). */
export function getCartSnapshot(): CartLine[] {
  syncSnapshotFromStorage();
  return snapshot;
}

/** Stable snapshot for SSR — same reference every time. */
export function getServerCartSnapshot(): CartLine[] {
  return EMPTY_CART;
}

export function subscribeCart(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    // A null key means all storage was cleared.
    if (event.key === CART_KEY || event.key === null) listener();
  };
  cartListeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    cartListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function notifyCartListeners() {
  cartListeners.forEach((l) => l());
}

function persistCart(lines: CartLine[]) {
  if (!isBrowser()) return;
  const raw = JSON.stringify(lines);
  localStorage.setItem(CART_KEY, raw);
  snapshotRaw = raw;
  snapshot = lines.length === 0 ? EMPTY_CART : lines;
  notifyCartListeners();
}

function readCart(): CartLine[] {
  syncSnapshotFromStorage();
  return snapshot;
}

export function getCartLines(): CartLine[] {
  return readCart();
}

export function addToCart(line: Omit<CartLine, "quantity">, quantity = 1) {
  const current = readCart();
  const existing = current.find((l) => l.variantId === line.variantId);
  const added: CartLine = {
    ...line,
    quantity: Math.min(
      (existing?.quantity ?? 0) + quantity,
      line.maxQuantity ?? Infinity,
    ),
  };
  const lines = existing
    ? current.map((l) => (l === existing ? added : l))
    : [...current, added];
  persistCart(lines);
  return lines;
}

export function updateQuantity(variantId: string, quantity: number) {
  let lines = [...readCart()];
  if (quantity <= 0) {
    lines = lines.filter((l) => l.variantId !== variantId);
  } else {
    lines = lines.map((l) =>
      l.variantId === variantId ? { ...l, quantity } : l,
    );
  }
  persistCart(lines);
  return lines;
}

/** Takes a paid order's lines out of the bag, keeping anything added since. */
export function removePurchased(purchased: CartLine[]) {
  const bought = new Map(purchased.map((l) => [l.variantId, l.quantity]));
  persistCart(
    readCart()
      .map((l) => ({ ...l, quantity: l.quantity - (bought.get(l.variantId) ?? 0) }))
      .filter((l) => l.quantity > 0),
  );
}

export function cartSubtotalKobo(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.priceKobo * l.quantity, 0);
}