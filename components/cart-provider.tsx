"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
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
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  openBag: () => void;
  addLine: (
    line: Omit<CartLine, "quantity">,
    quantity?: number,
    options?: { openBag?: boolean },
  ) => void;
  setQuantity: (variantId: string, quantity: number) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [bagOpen, setBagOpen] = useState(false);

  const lines = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );

  const openBag = useCallback(() => setBagOpen(true), []);

  const addLine = useCallback(
    (
      line: Omit<CartLine, "quantity">,
      quantity = 1,
      options?: { openBag?: boolean },
    ) => {
      cartAdd(line, quantity);
      if (options?.openBag !== false) setBagOpen(true);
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
    () => ({
      lines,
      count,
      bagOpen,
      setBagOpen,
      openBag,
      addLine,
      setQuantity,
    }),
    [lines, count, bagOpen, openBag, addLine, setQuantity],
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