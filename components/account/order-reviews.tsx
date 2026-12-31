"use client";

import { Star } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/icons/icon";
import { Stars } from "@/components/stars";
import { Button } from "@/components/ui/button";
import { OrderReviewsSkeleton } from "@/components/ui/skeleton-layouts";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/cn";
import { isFulfilled, type Tracking } from "@/lib/delivery";
import type { BuyerActions } from "@/lib/orders";
import { plainLinkClassName } from "@/lib/plain-link";
import {
  fetchReviewable,
  MAX_REVIEW_PHOTOS,
  REVIEW_PHOTO_TYPES,
  saveReview,
  uploadReviewPhoto,
  type Reviewable,
} from "@/lib/reviews";

const STATUS = {
  pending: "Thank you. We are checking your review before it goes up.",
  published: "Your review is on the product page.",
  rejected: "We did not publish this review. You can change it and send it again.",
};

/** Lets the buyer review what arrived. Shows nothing before then, or to anyone else. */
export function OrderReviews({
  order,
  token = "",
}: {
  order: {
    status: string;
    tracking: Tracking | null;
    actions?: BuyerActions | null;
  };
  token?: string;
}) {
  const orderId = order.actions?.orderId;
  const open = Boolean(orderId && order.status === "paid" && isFulfilled(order.tracking));
  const [items, setItems] = useState<Reviewable[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !orderId) return;
    let stale = false;
    fetchReviewable(orderId, token)
      .then((found) => {
        if (!stale) setItems(found);
      })
      .catch(() => {
        if (!stale) setFailed(true);
      });
    return () => {
      stale = true;
    };
  }, [open, orderId, token, attempt]);

  if (!open || !orderId || items?.length === 0) return null;

  return (
    <section aria-label="Your reviews" className="mt-6 border-t border-stone-100 pt-6 text-sm">
      <h2 className="text-xs uppercase tracking-wide text-stone-500">Your reviews</h2>
      {failed ? (
        <p role="alert" className="mt-3 text-red-700">
          Your reviews did not load.{" "}
          <button
            type="button"
            className={plainLinkClassName({ tone: "default" })}
            onClick={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </p>
      ) : !items ? (
        <OrderReviewsSkeleton />
      ) : (
        <ul className="mt-3 space-y-6">
          {items.map((item) => (
            <li key={item.productId}>
              <p className="font-medium text-stone-900">{item.productName}</p>
              {editing === item.productId ? (
                <ReviewForm
                  item={item}
                  orderId={orderId}
                  token={token}
                  onCancel={() => setEditing(null)}
                  onSaved={(saved) => {
                    setItems(saved);
                    setEditing(null);
                    toast.success("Review sent");
                  }}
                />
              ) : (
                <>
                  {item.status ? (
                    <div className="mt-2 space-y-1 text-stone-700">
                      <Stars rating={item.rating ?? 0} />
                      <p className="whitespace-pre-line break-words">{item.body}</p>
                      <p className="text-stone-600">{STATUS[item.status]}</p>
                    </div>
                  ) : null}
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-3"
                    aria-label={`${item.status ? "Change review of" : "Review"} ${item.productName}`}
                    onClick={() => setEditing(item.productId)}
                  >
                    {item.status ? "Change review" : "Write a review"}
                  </Button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ReviewForm({
  item,
  orderId,
  token,
  onCancel,
  onSaved,
}: {
  item: Reviewable;
  orderId: string;
  token: string;
  onCancel: () => void;
  onSaved: (items: Reviewable[]) => void;
}) {
  const id = useId();
  const [rating, setRating] = useState(item.rating ?? 0);
  const [body, setBody] = useState(item.body ?? "");
  const [photos, setPhotos] = useState(item.photos ?? []);
  const [busy, setBusy] = useState<"photos" | "save" | null>(null);
  const [error, setError] = useState("");

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_REVIEW_PHOTOS - photos.length;
    if (files.length > room) {
      setError(`You can add up to ${MAX_REVIEW_PHOTOS} photos.`);
      return;
    }
    setBusy("photos");
    setError("");
    try {
      for (const file of Array.from(files)) {
        const url = await uploadReviewPhoto(orderId, token, file);
        setPhotos((now) => [...now, url]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "The photo did not upload. Try again.");
    }
    setBusy(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) {
      setError("Choose a number of stars.");
      return;
    }
    setBusy("save");
    setError("");
    try {
      onSaved(
        await saveReview(orderId, token, {
          productId: item.productId,
          rating,
          body: body.trim(),
          photos,
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your review was not sent. Try again.");
      setBusy(null);
    }
  }

  return (
    <form className="mt-3 space-y-4" onSubmit={onSubmit}>
      <fieldset>
        <legend className="text-stone-700">Your rating</legend>
        <div className="mt-1 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className="inline-flex size-11 cursor-pointer items-center justify-center has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-stone-900"
            >
              <input
                type="radio"
                name={`${id}-rating`}
                className="sr-only"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
              />
              <span className="sr-only">
                {n} {n === 1 ? "star" : "stars"}
              </span>
              <Icon
                icon={Star}
                className={cn("size-6", n <= rating ? "fill-current text-stone-900" : "text-stone-400")}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor={`${id}-body`} className="text-stone-700">
          Your review
        </label>
        <Textarea
          id={`${id}-body`}
          className="mt-1 min-h-[96px]"
          maxLength={2000}
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor={`${id}-photos`} className="text-stone-700">
          Photos (optional, up to {MAX_REVIEW_PHOTOS})
        </label>
        <input
          id={`${id}-photos`}
          type="file"
          multiple
          accept={REVIEW_PHOTO_TYPES.join(",")}
          className="mt-1 block w-full text-sm file:mr-3 file:min-h-11 file:border file:border-stone-300 file:bg-white file:px-4"
          disabled={busy !== null || photos.length >= MAX_REVIEW_PHOTOS}
          onChange={(e) => {
            void addPhotos(e.target.files);
            e.target.value = "";
          }}
        />
        {busy === "photos" ? (
          <p role="status" className="mt-2 text-stone-600">
            Uploading…
          </p>
        ) : null}
        {photos.length ? (
          <ul className="mt-3 flex flex-wrap gap-3">
            {photos.map((url, i) => (
              <li key={url} className="text-center">
                <span className="relative block size-20 bg-stone-100">
                  <Image src={url} alt={`Your photo ${i + 1}`} fill sizes="80px" className="object-cover" />
                </span>
                <button
                  type="button"
                  className={plainLinkClassName({ tone: "default", size: "xs", className: "min-h-11" })}
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => setPhotos((now) => now.filter((p) => p !== url))}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <p className="text-xs text-stone-600">
        Shown with your first name and last initial once we have checked it.
      </p>
      {error ? (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={busy !== null}>
          <SpinnerButtonContent pending={busy === "save"} label="Sending">
            Send review
          </SpinnerButtonContent>
        </Button>
        <Button variant="ghost" disabled={busy !== null} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
