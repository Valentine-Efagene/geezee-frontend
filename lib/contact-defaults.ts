/** Public defaults when the shop has not set a field in store settings. */
export const DEFAULT_CONTACT_EMAIL = "Geezeehairs@gmail.com";
export const DEFAULT_INSTAGRAM_URL = "https://www.instagram.com/geezeehairs/";

export type ContactFields = {
  contactEmail: string | null;
  contactPhone: string | null;
  whatsappNumber: string | null;
  whatsappUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  facebookUrl: string | null;
  twitterUrl: string | null;
  businessAddress: string | null;
};

function filled(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Fill empty public contact fields with the shop's known email and Instagram.
 * Phone and WhatsApp stay empty until the owner sets them.
 */
export function resolveStoreContact(raw: ContactFields): ContactFields {
  return {
    contactEmail: filled(raw.contactEmail) ?? DEFAULT_CONTACT_EMAIL,
    contactPhone: filled(raw.contactPhone),
    whatsappNumber: filled(raw.whatsappNumber),
    whatsappUrl: filled(raw.whatsappUrl),
    instagramUrl: filled(raw.instagramUrl) ?? DEFAULT_INSTAGRAM_URL,
    tiktokUrl: filled(raw.tiktokUrl),
    facebookUrl: filled(raw.facebookUrl),
    twitterUrl: filled(raw.twitterUrl),
    businessAddress: filled(raw.businessAddress),
  };
}
