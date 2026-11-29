import { apiFetch } from "@/lib/api";

export type JoinWaitlistInput = {
  name: string;
  email: string;
  phone?: string;
  preferredLength?: string;
};

export function joinProductWaitlist(slug: string, body: JoinWaitlistInput) {
  return apiFetch<{ id: string; email: string }>(`/products/${slug}/waitlist`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}