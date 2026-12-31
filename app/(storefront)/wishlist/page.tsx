"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { EmptyState } from "@/components/empty-state";
import { ProductCard } from "@/components/product-card";
import { PlainLink } from "@/components/ui/plain-link";
import { ProductGridSkeleton } from "@/components/ui/skeleton-layouts";
import { useWishlist } from "@/components/wishlist-provider";
import type { ProductListItem } from "@/lib/catalog";
import { fetchGuestCards } from "@/lib/wishlist";

export default function WishlistPage() {
  const { session } = useAuth();
  const { ids, state, retry } = useWishlist();
  const [cards, setCards] = useState<ProductListItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Removing a piece only hides its card, so the rest are fetched once.
  const missing = ids.some((id) => !cards?.some((card) => card.id === id));
  const wanted = ids.join(",");

  useEffect(() => {
    if (state !== "ready" || (cards && !missing)) return;
    let stale = false;
    fetchGuestCards(wanted ? wanted.split(",") : [])
      .then((found) => {
        if (!stale) setCards(found);
      })
      .catch(() => {
        if (!stale) setFailed(true);
      });
    return () => {
      stale = true;
    };
    // `cards` is left out: a piece taken off sale never arrives, and would be asked for again and again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, wanted, attempt]);

  const shown = cards?.filter((card) => ids.includes(card.id));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Wishlist</h1>
      {!session && ids.length ? (
        <p className="mt-2 text-sm text-stone-600">
          Kept in this browser.{" "}
          <PlainLink href="/login" tone="default">
            Sign in
          </PlainLink>{" "}
          to see it on all your devices.
        </p>
      ) : null}
      {failed || state === "failed" ? (
        <EmptyState
          framed
          className="mt-8"
          title="Your wishlist did not load"
          description="Check your connection and try again."
          action={{
            label: "Try again",
            onClick: () => {
              setFailed(false);
              setAttempt((n) => n + 1);
              if (state === "failed") retry();
            },
          }}
        />
      ) : !shown ? (
        <ProductGridSkeleton label="Loading your wishlist" />
      ) : shown.length === 0 ? (
        <EmptyState
          framed
          className="mt-8"
          title="Nothing saved yet"
          description="Tap the heart on a piece to keep it here."
          action={{ label: "Shop all", href: "/shop" }}
        />
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
