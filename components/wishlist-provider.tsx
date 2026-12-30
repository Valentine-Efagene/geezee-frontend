"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import {
  addToWishlist,
  fetchWishlist,
  guestWishlist,
  removeFromWishlist,
  saveGuestWishlist,
} from "@/lib/wishlist";

type WishlistValue = {
  /** Newest first. */
  ids: string[];
  state: "loading" | "ready" | "failed";
  has: (productId: string) => boolean;
  toggle: (productId: string) => void;
  retry: () => void;
};

const WishlistContext = createContext<WishlistValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { authReady, session } = useAuth();
  const account = session?.email ?? null;
  const [ids, setIds] = useState<string[]>([]);
  const [state, setState] = useState<WishlistValue["state"]>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!authReady) return;
    let stale = false;
    const saved = guestWishlist();
    const load = async () => {
      if (!account) return saved;
      // What they saved before signing in joins the account's list.
      const cards = saved.length
        ? await addToWishlist(saved)
        : await fetchWishlist();
      saveGuestWishlist([]);
      return cards.map((card) => card.id);
    };
    load()
      .then((loaded) => {
        if (stale) return;
        setIds(loaded);
        setState("ready");
      })
      .catch(() => {
        if (stale) return;
        setIds(saved);
        setState("failed");
      });
    return () => {
      stale = true;
    };
  }, [authReady, account, attempt]);

  const toggle = useCallback(
    (productId: string) => {
      const saved = ids.includes(productId);
      const next = saved
        ? ids.filter((id) => id !== productId)
        : [productId, ...ids];
      setIds(next);
      if (!account) {
        saveGuestWishlist(next);
        return;
      }
      const change = saved
        ? removeFromWishlist(productId)
        : addToWishlist([productId]);
      change.catch(() => {
        // Undo only this one: they may have saved others meanwhile.
        setIds((now) =>
          saved
            ? [productId, ...now.filter((id) => id !== productId)]
            : now.filter((id) => id !== productId),
        );
        toast.error("Could not update your wishlist. Try again.");
      });
    },
    [account, ids],
  );

  const value = useMemo(
    () => ({
      ids,
      state,
      has: (productId: string) => ids.includes(productId),
      toggle,
      retry: () => {
        setState("loading");
        setAttempt((n) => n + 1);
      },
    }),
    [ids, state, toggle],
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

export function useWishlist() {
  const value = useContext(WishlistContext);
  if (!value) throw new Error("useWishlist requires WishlistProvider");
  return value;
}
