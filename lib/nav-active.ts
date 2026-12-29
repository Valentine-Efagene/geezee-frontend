/** Primary shop nav: which item is the current page. */

export function isNewThisSeasonActive(
  pathname: string,
  collection: string | null,
  sort: string | null,
): boolean {
  return pathname === "/shop" && !collection && sort === "newest";
}

export function isShopAllActive(
  pathname: string,
  collection: string | null,
  sort: string | null,
): boolean {
  if (collection) return false;
  if (pathname.startsWith("/products/")) return sort !== "newest";
  return pathname === "/shop" && sort !== "newest";
}

export function isCollectionActive(
  collection: string | null,
  slug: string,
): boolean {
  return collection === slug;
}
