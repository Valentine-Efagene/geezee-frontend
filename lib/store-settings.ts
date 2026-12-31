import { unstable_cache } from "next/cache";
import { cache } from "react";
import type { DeliveryTime } from "@/lib/delivery-times";
import { publicApiUrl } from "@/lib/env";
import type { ShopContent } from "@/lib/shop-pages";

/** Trimmed non-empty string for display; null when blank or whitespace. */
export function nonEmptyContactValue(
  value: string | null | undefined,
): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export type SizeGuide = {
  length: string | null;
  density: string | null;
  capSize: string | null;
};

export type ReturnRules = {
  /** Null until the owner sets one. */
  restockingPercent: number | null;
  /** What cannot be returned. */
  exclusions: string[];
};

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
  /** The owner's own words. Each part is null until it is written. */
  sizeGuide: SizeGuide;
  /** Empty while the API cannot be reached: pages then leave the times out. */
  deliveryTimes: DeliveryTime[];
  returnRules: ReturnRules;
  /** Null while the API cannot be reached. */
  content: ShopContent | null;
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
  sizeGuide: { length: null, density: null, capSize: null },
  deliveryTimes: [],
  returnRules: { restockingPercent: null, exclusions: [] },
  content: null,
};

async function fetchStoreContact(): Promise<StoreContact> {
  const res = await fetch(`${publicApiUrl()}/settings/store`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Store settings answered ${res.status}`);
  // An API from before a field was added leaves it out.
  return { ...EMPTY_STORE_CONTACT, ...(await res.json()) } as StoreContact;
}

/** A failure is not kept, so the last good answer stays in use while the API is down. */
const cachedStoreContact = unstable_cache(
  fetchStoreContact,
  ["store-contact-v5"],
  { tags: ["store-settings"], revalidate: 60 },
);

/** Asked once per page, however many parts of it need this. */
export const getStoreContact = cache(() =>
  cachedStoreContact().catch(() => EMPTY_STORE_CONTACT),
);

export async function getShopContent() {
  return (await getStoreContact()).content;
}

/** Returns null when WhatsApp is not configured — never a placeholder number. */
export async function getWhatsappSupportUrl(): Promise<string | null> {
  const store = await getStoreContact();
  return store.whatsappUrl?.trim() || null;
}