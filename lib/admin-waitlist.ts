import { fetchWithResumeRetry } from "./api-resilience";
import { apiFetch } from "@/lib/api";

export type WaitlistEntry = {
  id: string;
  productId: string;
  name: string | null;
  email: string;
  phone: string | null;
  preferredLength: string | null;
  createdAt: string;
  notifiedAt: string | null;
  notifyStatus: string | null;
  notifyError: string | null;
  /** Set when they are waiting for one sold-out option. They are emailed by themselves when it returns. */
  variantId?: string | null;
  variantLabel?: string | null;
};

export function listProductWaitlist(productId: string) {
  return apiFetch<WaitlistEntry[]>(`/admin/products/${productId}/waitlist`);
}

export function notifyProductWaitlist(productId: string) {
  return apiFetch<{ attempted: number; sent: number; failed: number }>(
    `/admin/products/${productId}/waitlist/notify`,
    { method: "POST" },
  );
}

export async function downloadWaitlistCsv(productId: string) {
  const { ensureFreshSession } = await import("./auth");
  const { publicApiUrl } = await import("./env");
  const session = await ensureFreshSession();
  const base = publicApiUrl();
  const res = await fetchWithResumeRetry(`${base}/admin/products/${productId}/waitlist/export.csv`, {
    headers: session?.accessToken
      ? { Authorization: `Bearer ${session.accessToken}` }
      : {},
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Export failed");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `waitlist-${productId}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}