import type { HomePayload, ProductListItem } from "@/lib/catalog";
import {
  defaultHeroImage,
  productPlaceholderImages,
  unsplash,
} from "@/lib/placeholder-media";

function demoProduct(
  index: number,
  slug: string,
  name: string,
  texture: string,
  colour: string,
  laceType: string,
  priceKobo: number,
  isNewSeason: boolean,
  collectionSlugs: string[] = ["classic"],
  maxPriceKobo?: number,
): ProductListItem {
  return {
    id: `demo-${slug}`,
    slug,
    name,
    texture,
    colour,
    laceType,
    isNewSeason,
    imageUrl: productPlaceholderImages[index % productPlaceholderImages.length],
    priceKobo,
    maxPriceKobo: maxPriceKobo ?? priceKobo,
    collectionSlugs,
    inStock: true,
  };
}

/** Matches seed catalog slugs so links work once the API is up. */
export const fallbackHome: HomePayload = {
  tagline: "Made for the slay",
  heroImageUrl: defaultHeroImage,
  newThisSeason: [
    demoProduct(0, "glam-wave-lob", "Glam Wave — Lob Edit", "wavy", "1B natural black", "13x6", 185_000_00, true, ["classic"], 210_000_00),
    demoProduct(1, "riviera-hollywood", "Riviera — Hollywood Edit", "straight", "Mocha brown", "13x4", 245_000_00, true, ["elite"], 320_000_00),
    demoProduct(2, "raw-sea-wavy", "Raw SEA wavy", "wavy", "Natural black", "13x6", 275_000_00, true),
    demoProduct(3, "raw-indian-curly", "13×6 HD lace raw Indian curly", "curly", "2 toned brown", "13x6", 290_000_00, true),
  ],
  featured: [
    demoProduct(4, "everyday-straight-bob", "Everyday straight bob", "straight", "Jet black", "4x4", 145_000_00, false),
    demoProduct(0, "blonde-brown-highlights", "Blonde × brown highlights", "wavy", "Highlighted blonde", "5x5", 198_000_00, false),
    demoProduct(2, "raw-sea-wavy", "Raw SEA wavy", "wavy", "Natural black", "13x6", 275_000_00, true),
  ],
  trust: [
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
      body: "Unopened units within 7 days. Full policy on every product page.",
    },
  ],
};

export const textureSpotlights = [
  {
    label: "Straight",
    href: "/shop?texture=straight",
    image: unsplash.editorialHero,
    blurb: "Silky red-carpet lengths and sharp bobs.",
  },
  {
    label: "Wavy",
    href: "/shop?texture=wavy",
    image: unsplash.glamStyling,
    blurb: "Soft glam from lob to mid-chest.",
  },
  {
    label: "Curly",
    href: "/shop?texture=curly",
    image: unsplash.beautyFlatlay,
    blurb: "Volume and bounce with HD lace.",
  },
] as const;

export function resolveHome(api: HomePayload | null): {
  home: HomePayload;
  catalogLive: boolean;
} {
  if (!api) {
    return { home: fallbackHome, catalogLive: false };
  }
  const home: HomePayload = {
    ...api,
    heroImageUrl: api.heroImageUrl || fallbackHome.heroImageUrl,
    newThisSeason:
      api.newThisSeason.length > 0 ? api.newThisSeason : fallbackHome.newThisSeason,
    featured: api.featured.length > 0 ? api.featured : fallbackHome.featured,
    trust: api.trust.length > 0 ? api.trust : fallbackHome.trust,
  };
  return { home, catalogLive: true };
}