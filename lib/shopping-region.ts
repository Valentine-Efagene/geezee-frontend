export type ShoppingRegionId =
  | "ng"
  | "uk"
  | "us"
  | "ca"
  | "fr"
  | "de"
  | "ae"
  | "za"
  | "au"
  | "intl";

export type ShoppingRegion = {
  id: ShoppingRegionId;
  label: string;
  currency: string;
};

/** Mirrors Good Hair Global’s country list; Nigeria stays the checkout currency. */
export const SHOPPING_REGIONS: ShoppingRegion[] = [
  { id: "ng", label: "Nigeria", currency: "NGN" },
  { id: "uk", label: "United Kingdom", currency: "GBP" },
  { id: "us", label: "United States", currency: "USD" },
  { id: "ca", label: "Canada", currency: "CAD" },
  { id: "fr", label: "France", currency: "EUR" },
  { id: "de", label: "Germany", currency: "EUR" },
  { id: "ae", label: "United Arab Emirates", currency: "AED" },
  { id: "za", label: "South Africa", currency: "ZAR" },
  { id: "au", label: "Australia", currency: "AUD" },
  { id: "intl", label: "Other country", currency: "USD" },
];

export const DEFAULT_SHOPPING_REGION_ID: ShoppingRegionId = "ng";

export const SHOPPING_REGION_STORAGE_KEY = "gee_shopping_region_id";

export function getShoppingRegion(
  id: ShoppingRegionId,
): ShoppingRegion | undefined {
  return SHOPPING_REGIONS.find((r) => r.id === id);
}