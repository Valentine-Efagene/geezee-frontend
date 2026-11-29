import { unstable_cache } from "next/cache";
import { apiFetch } from "@/lib/api";

export type StoreContact = {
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

async function fetchStoreContact(): Promise<StoreContact> {
  return apiFetch<StoreContact>("/settings/store");
}

export const getStoreContact = unstable_cache(
  fetchStoreContact,
  ["store-contact"],
  { tags: ["store-settings"], revalidate: 300 },
);

export async function getWhatsappSupportUrl(): Promise<string> {
  const store = await getStoreContact();
  if (store.whatsappUrl) return store.whatsappUrl;
  return (
    process.env.NEXT_PUBLIC_WHATSAPP_URL ??
    "https://wa.me/2340000000000?text=Hi%20Geezee"
  );
}