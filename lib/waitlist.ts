import { publicApiFetch } from "@/lib/api";

/** With `variantId` it asks to hear when that sold-out option is back, and needs only the email. */
export type JoinWaitlistInput = {
  name?: string;
  variantId?: string;
  email: string;
  phone?: string;
  preferredLength?: string;
};

export type JoinWaitlistResult = {
  id: string;
  email: string;
  alreadyJoined?: boolean;
};

export function joinProductWaitlist(slug: string, body: JoinWaitlistInput) {
  return publicApiFetch<JoinWaitlistResult>(`/products/${slug}/waitlist`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}