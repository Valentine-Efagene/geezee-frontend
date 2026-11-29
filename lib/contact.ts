/**
 * @deprecated Use getWhatsappSupportUrl() from @/lib/store-settings (server) instead.
 */
export function whatsappSupportUrlFromStore(store: {
  whatsappUrl: string | null;
}): string | null {
  return store.whatsappUrl?.trim() || null;
}