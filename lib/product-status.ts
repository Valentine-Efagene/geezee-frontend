export type ProductStatus = "draft" | "coming_soon" | "published";

export const PRODUCT_STATUS_OPTIONS: {
  value: ProductStatus;
  label: string;
  description: string;
}[] = [
  {
    value: "draft",
    label: "Draft",
    description: "Only you can see it.",
  },
  {
    value: "coming_soon",
    label: "Coming soon",
    description: "On the shop, sold only as a pre-order if a payment plan allows it.",
  },
  {
    value: "published",
    label: "Published",
    description: "Live for purchase with prices and stock.",
  },
];

export function productStatusLabel(status: ProductStatus): string {
  return PRODUCT_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status;
}

export function isStorefrontVisible(status: ProductStatus): boolean {
  return status === "published" || status === "coming_soon";
}