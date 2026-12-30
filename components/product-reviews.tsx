"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ReviewPhotos } from "@/components/review-photos";
import { Stars } from "@/components/stars";
import { Button } from "@/components/ui/button";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { formatLagosDate } from "@/lib/lagos-time";
import { fetchMoreReviews, type ProductReviews } from "@/lib/reviews";

export function ProductReviewList({
  slug,
  reviews,
}: {
  slug: string;
  reviews: ProductReviews;
}) {
  const [items, setItems] = useState(reviews.items);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);

  async function more() {
    setBusy(true);
    try {
      const next = await fetchMoreReviews(slug, page + 1);
      setItems((now) => [
        ...now,
        ...next.items.filter((r) => !now.some((n) => n.id === r.id)),
      ]);
      setPage(page + 1);
    } catch {
      toast.error("Could not load more reviews. Try again.");
    }
    setBusy(false);
  }

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="border-t border-stone-200"
    >
      <div className="mx-auto max-w-6xl px-4 py-14">
        <h2 id="reviews-heading" className="font-serif text-2xl text-stone-900">
          Reviews
        </h2>
        {reviews.count === 0 ? (
          <p className="mt-3 text-sm text-stone-600">
            No reviews yet. Buyers can write one from their order once it arrives.
          </p>
        ) : (
          <>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-stone-700">
              <Stars rating={reviews.average} />
              {reviews.average.toFixed(1)} from {reviews.count}{" "}
              {reviews.count === 1 ? "buyer" : "buyers"}
            </p>
            <ul className="mt-8 grid gap-8 md:grid-cols-2">
              {items.map((review) => (
                <li key={review.id} className="min-w-0 border-t border-stone-200 pt-5 text-sm">
                  <Stars rating={review.rating} />
                  <p className="mt-2 whitespace-pre-line break-words leading-relaxed text-stone-800">
                    {review.body}
                  </p>
                  <ReviewPhotos
                    urls={review.photos}
                    title={`Review by ${review.authorName}`}
                  />
                  <p className="mt-3 text-stone-600">
                    {review.authorName} · Verified buyer ·{" "}
                    {formatLagosDate(review.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
            {items.length < reviews.count ? (
              <Button
                variant="secondary"
                className="mt-8"
                disabled={busy}
                onClick={() => void more()}
              >
                <SpinnerButtonContent pending={busy} label="Loading reviews">
                  Show more
                </SpinnerButtonContent>
              </Button>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
