"use client";

import { apiFetch, publicApiFetch } from "@/lib/api";
import type { ProductListItem } from "@/lib/catalog";

const KEY = "geezee_wishlist";
const LIMIT = 200;

/** Newest first. Only for guests: an account keeps its own list. */
export function guestWishlist(): string[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(ids)
      ? ids.filter((id): id is string => typeof id === "string").slice(0, LIMIT)
      : [];
  } catch {
    return [];
  }
}

export function saveGuestWishlist(ids: string[]) {
  try {
    if (ids.length) localStorage.setItem(KEY, JSON.stringify(ids.slice(0, LIMIT)));
    else localStorage.removeItem(KEY);
  } catch {
    // Private browsing: it lasts until the tab closes.
  }
}

export const fetchWishlist = () => apiFetch<ProductListItem[]>("/wishlist");

export const addToWishlist = (productIds: string[]) =>
  apiFetch<ProductListItem[]>("/wishlist", {
    method: "POST",
    body: JSON.stringify({ productIds }),
  });

export const removeFromWishlist = (productId: string) =>
  apiFetch<ProductListItem[]>(`/wishlist/${productId}`, { method: "DELETE" });

/** In the order they were saved. */
export async function fetchGuestCards(ids: string[]): Promise<ProductListItem[]> {
  if (!ids.length) return [];
  const cards = await publicApiFetch<ProductListItem[]>(
    `/products?ids=${ids.map(encodeURIComponent).join(",")}`,
  );
  return cards.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}
