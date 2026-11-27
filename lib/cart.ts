"use client";

export type CartLine = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  variantLabel: string;
  priceKobo: number;
  quantity: number;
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
  cartListeners.add(listener);
  return () => {
    cartListeners.delete(listener);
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
  const lines = [...readCart()];
  const existing = lines.find((l) => l.variantId === line.variantId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    lines.push({ ...line, quantity });
  }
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

export function cartSubtotalKobo(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.priceKobo * l.quantity, 0);
}