export const CATALOG_CHANGED_EVENT = "geezee:catalog-changed";

export type CatalogChangedDetail = {
  deletedProductId?: string;
};

export function dispatchCatalogChanged(detail?: CatalogChangedDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<CatalogChangedDetail>(CATALOG_CHANGED_EVENT, { detail }),
  );
}