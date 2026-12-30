"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ReviewPhotos } from "@/components/review-photos";
import { Stars } from "@/components/stars";
import { Button } from "@/components/ui/button";
import { PlainLink } from "@/components/ui/plain-link";
import { DeliveriesSkeleton } from "@/components/ui/skeleton-layouts";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { formatLagosDateTime } from "@/lib/lagos-time";
import {
  fetchAdminReviews,
  moderateReview,
  type AdminReview,
  type ReviewStatus,
} from "@/lib/reviews";

const TABS: { status: ReviewStatus; label: string; empty: string }[] = [
  { status: "pending", label: "To check", empty: "Nothing to check." },
  { status: "published", label: "Published", empty: "Nothing published yet." },
  { status: "rejected", label: "Not published", empty: "Nothing turned down." },
];

type Loaded = { status: ReviewStatus; rows?: AdminReview[]; error?: string };

export default function AdminReviewsPage() {
  const [tab, setTab] = useState(TABS[0]);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    let stale = false;
    fetchAdminReviews(tab.status)
      .then((rows) => {
        if (!stale) setLoaded({ status: tab.status, rows });
      })
      .catch((e) => {
        if (stale) return;
        setLoaded({
          status: tab.status,
          error: e instanceof Error ? e.message : "Could not load reviews",
        });
      });
    return () => {
      stale = true;
    };
  }, [tab, attempt]);

  async function decide(review: AdminReview, status: "published" | "rejected") {
    setBusy(review.id + status);
    try {
      await moderateReview(review.id, status);
      setLoaded((now) =>
        now?.rows ? { ...now, rows: now.rows.filter((r) => r.id !== review.id) } : now,
      );
      toast.success(status === "published" ? "Review published" : "Review not published");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save. Try again.");
    }
    setBusy("");
  }

  const current = loaded?.status === tab.status ? loaded : null;

  return (
    <div className="mx-auto min-w-0 max-w-3xl space-y-6">
      <h1 className="font-serif text-2xl text-stone-900">Reviews</h1>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
        {TABS.map((t) => (
          <Button
            key={t.status}
            size="sm"
            variant={t === tab ? "primary" : "secondary"}
            aria-pressed={t === tab}
            onClick={() => setTab(t)}
          >
            {t.label}
          </Button>
        ))}
      </div>
      {current?.error ? (
        <div className="space-y-3">
          <p role="alert" className="text-sm text-red-700">
            {current.error}
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              setLoaded(null);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </Button>
        </div>
      ) : !current?.rows ? (
        <DeliveriesSkeleton />
      ) : current.rows.length === 0 ? (
        <p className="border border-stone-200 bg-white px-4 py-8 text-center text-sm text-stone-500">
          {tab.empty}
        </p>
      ) : (
        <ul className="space-y-3">
          {current.rows.map((review) => (
            <li
              key={review.id}
              className="border border-stone-200 bg-white p-4 text-sm text-stone-700"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <PlainLink href={`/products/${review.productSlug}`} tone="emphasis">
                  {review.productName}
                </PlainLink>
                <Stars rating={review.rating} />
              </div>
              <p className="mt-2 whitespace-pre-line break-words text-stone-900">
                {review.body}
              </p>
              <ReviewPhotos urls={review.photos} title={`Review by ${review.authorName}`} />
              <p className="mt-3 text-stone-600">
                {review.authorName} · {formatLagosDateTime(review.createdAt)} ·{" "}
                <PlainLink href={`/admin/orders/${review.orderId}`} tone="default">
                  Order {review.orderId.slice(0, 8).toUpperCase()}
                </PlainLink>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {review.status !== "published" ? (
                  <Button
                    size="sm"
                    disabled={busy !== ""}
                    onClick={() => void decide(review, "published")}
                  >
                    <SpinnerButtonContent pending={busy === `${review.id}published`} label="Publishing">
                      Publish
                    </SpinnerButtonContent>
                  </Button>
                ) : null}
                {review.status !== "rejected" ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busy !== ""}
                    onClick={() => void decide(review, "rejected")}
                  >
                    <SpinnerButtonContent pending={busy === `${review.id}rejected`} label="Saving">
                      {review.status === "published" ? "Take down" : "Do not publish"}
                    </SpinnerButtonContent>
                  </Button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
