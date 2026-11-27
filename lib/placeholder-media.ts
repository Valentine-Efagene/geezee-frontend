/**
 * Free, high-quality placeholders until Ofure campaign assets ship.
 * Sources: Unsplash (+ optional loop via NEXT_PUBLIC_HERO_MOTION_URL).
 */

const qs = (w: number) =>
  `?auto=format&fit=crop&w=${w}&q=80`;

export const unsplash = {
  /** Editorial hero / campaign-style */
  editorialHero: `https://images.unsplash.com/photo-1522337360788-8b13dee7a37e${qs(1600)}`,
  glamStyling: `https://images.unsplash.com/photo-1560066984-138dadb4c035${qs(900)}`,
  beautyFlatlay: `https://images.unsplash.com/photo-1556228720-195a672e8a03${qs(900)}`,
  salonDetail: `https://images.unsplash.com/photo-1519699047748-de8e457a634e${qs(900)}`,
} as const;

export const defaultProductImage = unsplash.glamStyling;
export const defaultHeroImage = unsplash.editorialHero;

/** Indexed for seed/API rotation */
export const productPlaceholderImages: string[] = [
  unsplash.glamStyling,
  unsplash.editorialHero,
  unsplash.salonDetail,
  unsplash.beautyFlatlay,
  unsplash.glamStyling,
];

/**
 * Optional hero loop (optimized GIF or short MP4). Set in web/.env.local, e.g. from
 * Unsplash+, Pexels, or Coverr. Empty = slow Ken Burns on still only.
 */
export function heroMotionUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_HERO_MOTION_URL?.trim();
  return url ? url : null;
}