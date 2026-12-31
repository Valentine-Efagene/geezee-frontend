import { apiFetch } from "./api";
import type { Sale, SaleProduct } from "./sales";

const BASE = "/admin/sales";
const one = (id: string) => `${BASE}/${encodeURIComponent(id)}`;

export const fetchSales = () => apiFetch<Sale[]>(BASE);
export const fetchSale = (id: string) => apiFetch<Sale>(one(id));
export const fetchSaleProducts = () => apiFetch<SaleProduct[]>(`${BASE}/products`);

/** Without an id it is a new draft. */
export const saveSale = ({ id, ...sale }: Omit<Sale, "id" | "state"> & { id?: string }) =>
  apiFetch<Sale>(id ? one(id) : BASE, {
    method: id ? "PUT" : "POST",
    body: JSON.stringify(sale),
  });

export const activateSale = (id: string) =>
  apiFetch<Sale>(`${one(id)}/activate`, { method: "POST" });
export const endSale = (id: string) =>
  apiFetch<Sale>(`${one(id)}/end`, { method: "POST" });
export const deleteSale = (id: string) =>
  apiFetch<void>(one(id), { method: "DELETE" });
