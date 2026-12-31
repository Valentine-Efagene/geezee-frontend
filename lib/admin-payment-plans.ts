import { apiFetch } from "./api";
import type { PaymentPlan } from "./payment-plans";

const BASE = "/admin/payment-plans";
const one = (id: string) => `${BASE}/${encodeURIComponent(id)}`;

export const fetchPaymentPlans = () => apiFetch<PaymentPlan[]>(BASE);

export const fetchPaymentPlan = (id: string) => apiFetch<PaymentPlan>(one(id));

/** Without an id it is a new plan. */
export const savePaymentPlan = ({ id, ...plan }: Omit<PaymentPlan, "id"> & { id?: string }) =>
  apiFetch<PaymentPlan>(id ? one(id) : BASE, {
    method: id ? "PUT" : "POST",
    body: JSON.stringify(plan),
  });

export const deletePaymentPlan = (id: string) =>
  apiFetch<void>(one(id), { method: "DELETE" });
