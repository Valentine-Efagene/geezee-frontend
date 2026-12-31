import type { HomePayload } from "@/lib/catalog";
import { defaultHeroImage, unsplash } from "@/lib/placeholder-media";

const defaultTrust: HomePayload["trust"] = [
  {
    title: "Quality you can see",
    body: "Premium lace and hair, checked before every order ships.",
  },
  {
    title: "Delivery across Nigeria",
    body: "Clear fees at checkout. We ship to your door or pickup in Lagos.",
  },
  {
    title: "Easy returns",
    body: "Unopened units within 7 days. See our returns policy for details.",
  },
];

/** Copy-only fallback when the API is unreachable (no fake products). */
export const offlineHomeShell: HomePayload = {
  tagline: "Made for the slay",
  heroImageUrl: defaultHeroImage,
  newThisSeason: [],
  featured: [],
  trust: defaultTrust,
};

/** Used until the owner's own pictures and words load. */
export const textureSpotlights = [
  {
    texture: "straight",
    label: "Straight",
    image: unsplash.editorialHero,
    blurb: "Silky red-carpet lengths and sharp bobs.",
  },
  {
    texture: "wavy",
    label: "Wavy",
    image: unsplash.glamStyling,
    blurb: "Soft glam from lob to mid-chest.",
  },
  {
    texture: "curly",
    label: "Curly",
    image: unsplash.beautyFlatlay,
    blurb: "Volume and bounce with HD lace.",
  },
] as const;

export function resolveHome(api: HomePayload | null): {
  home: HomePayload;
  catalogLive: boolean;
} {
  if (!api) {
    return { home: offlineHomeShell, catalogLive: false };
  }
  const home: HomePayload = {
    ...api,
    heroImageUrl: api.heroImageUrl || defaultHeroImage,
    newThisSeason: api.newThisSeason,
    featured: api.featured,
    trust: api.trust.length > 0 ? api.trust : defaultTrust,
  };
  return { home, catalogLive: true };
}