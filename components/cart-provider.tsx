"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  addToCart as cartAdd,
  getCartSnapshot,
  getServerCartSnapshot,
  subscribeCart,
  updateQuantity,
  type CartLine,
} from "@/lib/cart";

type CartContextValue = {
  lines: CartLine[];
  count: number;
  addLine: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const lines = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );

  const addLine = useCallback(
    (line: Omit<CartLine, "quantity">, quantity = 1) => {
      cartAdd(line, quantity);
    },
    [],
  );

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    updateQuantity(variantId, quantity);
  }, []);

  const count = useMemo(
    () => lines.reduce((n, l) => n + l.quantity, 0),
    [lines],
  );

  const value = useMemo(
    () => ({ lines, count, addLine, setQuantity }),
    [lines, count, addLine, setQuantity],
  );

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart requires CartProvider");
  return ctx;
}