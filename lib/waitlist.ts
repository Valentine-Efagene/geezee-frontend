import { publicApiFetch } from "@/lib/api";

export type JoinWaitlistInput = {
  name: string;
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