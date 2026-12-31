import { apiFetch } from "./api";

/** An option people have paid towards and the shop does not have. */
export type ToStock = {
  variantId: string;
  productId: string;
  productName: string;
  comingSoon: boolean;
  variantLabel: string;
  imageUrl: string | null;
  /** People waiting, one piece each. */
  slots: number;
  /** Those who owe nothing more. */
  fullyPaid: number;
  paidKobo: number;
  outstandingKobo: number;
  waitingSince: string;
};

export const fetchToStock = () => apiFetch<ToStock[]>("/admin/to-stock");

export const recordStockArrived = (variantId: string, quantity: number) =>
  apiFetch<{ toPreOrders: number; onSale: number }>(
    `/admin/to-stock/${encodeURIComponent(variantId)}/arrived`,
    { method: "POST", body: JSON.stringify({ quantity }) },
  );
