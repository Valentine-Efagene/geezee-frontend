/** Accessible name for the bag button, with the item count pluralised. */
export function bagAriaLabel(count: number): string {
  if (count <= 0) return "Open bag";
  return `Open bag, ${count} ${count === 1 ? "item" : "items"}`;
}
