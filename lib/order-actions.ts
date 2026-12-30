import { apiFetch } from "./api";
import { rememberResumedCheckout } from "./checkout-idempotency";
import type { CustomerOrder } from "./orders";

const post = <T>(orderId: string, action: string, body: object) =>
  apiFetch<T>(`/orders/${encodeURIComponent(orderId)}/${action}`, {
    method: "POST",
    body: JSON.stringify(body),
  });

/** Sends the buyer to Paystack for an order they already placed. */
export async function resumePayment(orderId: string, token: string) {
  const { checkoutUrl } = await post<{ checkoutUrl: string }>(
    orderId,
    "payment",
    { paymentAccessToken: token || undefined },
  );
  if (token) rememberResumedCheckout(orderId, token);
  window.location.href = checkoutUrl;
}

/** Cancels an unpaid order, or asks the shop to cancel a paid one. */
export function cancelOrder(orderId: string, token: string, reason: string) {
  return post<CustomerOrder>(orderId, "cancel", {
    paymentAccessToken: token || undefined,
    reason: reason.trim() || undefined,
  });
}

type Receipt = { fileName: string; html: string };

export function fetchReceipt(orderId: string, token: string) {
  return post<Receipt>(orderId, "receipt", {
    paymentAccessToken: token || undefined,
  });
}

export function downloadReceipt({ fileName, html }: Receipt) {
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Some browsers read the file after the click returns.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Opens the print window, which can also save a PDF. */
export function printReceipt({ html }: Receipt) {
  const frame = document.createElement("iframe");
  // No scripts: the wording is the shop's own HTML.
  frame.setAttribute("sandbox", "allow-same-origin allow-modals");
  frame.title = "Receipt";
  frame.className = "sr-only";
  frame.srcdoc = html;
  frame.onload = () => {
    frame.contentWindow?.addEventListener("afterprint", () => frame.remove());
    frame.contentWindow?.print();
  };
  document.body.append(frame);
}
