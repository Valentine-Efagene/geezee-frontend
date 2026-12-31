import { apiFetch, publicApiFetch } from "@/lib/api";
import { fetchCatalogJson } from "@/lib/catalog-fetch";
import { publicApiUrl } from "@/lib/env";

export type ProductReview = {
  id: string;
  authorName: string;
  rating: number;
  body: string;
  photos: string[];
  createdAt: string;
};

export type ProductReviews = {
  count: number;
  average: number;
  /** A page of them, newest first. */
  items: ProductReview[];
};

export type ReviewStatus = "pending" | "published" | "rejected";

/** Something on a delivered order. All but the product is null until it is reviewed. */
export type Reviewable = {
  productId: string;
  productName: string;
  slug: string;
  status: ReviewStatus | null;
  rating: number | null;
  body: string | null;
  photos: string[] | null;
};

export type AdminReview = ProductReview & {
  productName: string;
  productSlug: string;
  orderId: string;
  status: ReviewStatus;
};

export const MAX_REVIEW_PHOTOS = 4;
export const MAX_PHOTO_MB = 8;
export const REVIEW_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** For the product page. Null when they cannot be loaded, so the page still shows. */
export async function getProductReviews(slug: string): Promise<ProductReviews | null> {
  try {
    return await fetchCatalogJson<ProductReviews>(
      `${publicApiUrl()}/products/${slug}/reviews`,
      { cache: "no-store" },
    );
  } catch {
    return null;
  }
}

export const fetchMoreReviews = (slug: string, page: number) =>
  publicApiFetch<ProductReviews>(`/products/${slug}/reviews?page=${page}`);

/** The token is from checkout. A signed-in owner needs none. */
export const fetchReviewable = (orderId: string, token: string) =>
  apiFetch<Reviewable[]>(`/orders/${orderId}/reviews/mine`, {
    method: "POST",
    body: JSON.stringify({ paymentAccessToken: token || undefined }),
  });

export const saveReview = (
  orderId: string,
  token: string,
  review: { productId: string; rating: number; body: string; photos: string[] },
) =>
  apiFetch<Reviewable[]>(`/orders/${orderId}/reviews`, {
    method: "POST",
    body: JSON.stringify({ paymentAccessToken: token || undefined, ...review }),
  });

export async function uploadReviewPhoto(orderId: string, token: string, file: File): Promise<string> {
  if (!REVIEW_PHOTO_TYPES.includes(file.type)) {
    throw new Error(`${file.name}: use a JPG, PNG or WebP photo.`);
  }
  if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
    throw new Error(`${file.name}: photos can be up to ${MAX_PHOTO_MB} MB.`);
  }
  const { uploadUrl, publicUrl } = await apiFetch<{ uploadUrl: string; publicUrl: string }>(
    `/orders/${orderId}/reviews/photo-url`,
    {
      method: "POST",
      body: JSON.stringify({
        paymentAccessToken: token || undefined,
        contentType: file.type,
        bytes: file.size,
      }),
    },
  );
  const sent = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!sent.ok) throw new Error(`${file.name} did not upload. Try again.`);
  return publicUrl;
}

export const fetchAdminReviews = (status: ReviewStatus) =>
  apiFetch<AdminReview[]>(`/admin/reviews?status=${status}`);

export const moderateReview = (id: string, status: "published" | "rejected") =>
  apiFetch<void>(`/admin/reviews/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
