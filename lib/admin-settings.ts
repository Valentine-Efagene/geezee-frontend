import { apiFetch } from "@/lib/api";

export type AdminShopSettings = {
  defaultDeliveryFeeKobo: number;
  geonamesUsername: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  whatsappNumber: string | null;
  whatsappUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  facebookUrl: string | null;
  twitterUrl: string | null;
  businessAddress: string | null;
  updatedAt: string;
};

export function getAdminShopSettings() {
  return apiFetch<AdminShopSettings>("/admin/settings");
}

export function updateAdminShopSettings(
  body: Partial<Omit<AdminShopSettings, "whatsappUrl" | "updatedAt">>,
) {
  return apiFetch<AdminShopSettings>("/admin/settings", {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}