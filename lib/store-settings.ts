import { unstable_cache } from "next/cache";
import { publicApiUrl } from "@/lib/env";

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

const EMPTY_STORE_CONTACT: StoreContact = {
  contactEmail: null,
  contactPhone: null,
  whatsappNumber: null,
  whatsappUrl: null,
  instagramUrl: null,
  tiktokUrl: null,
  facebookUrl: null,
  twitterUrl: null,
  businessAddress: null,
  updatedAt: new Date(0).toISOString(),
};

async function fetchStoreContact(): Promise<StoreContact> {
  try {
    const res = await fetch(`${publicApiUrl()}/settings/store`, {
      next: { revalidate: 300, tags: ["store-settings"] },
    });
    if (!res.ok) return EMPTY_STORE_CONTACT;
    return (await res.json()) as StoreContact;
  } catch {
    return EMPTY_STORE_CONTACT;
  }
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