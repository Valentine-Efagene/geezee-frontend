const DEFAULT_HERO_POSTER = "/hero/geezee-hero-poster.jpg";
const DEFAULT_STORY_POSTER = "/hero/geezee-story-poster.jpg";

function envOr(path: string, envKey: string): string {
  const v = process.env[envKey]?.trim();
  return v || path;
}

/** Full-bleed home hero still until campaign assets ship. */
export function heroCampaignPoster(): string {
  return envOr(DEFAULT_HERO_POSTER, "NEXT_PUBLIC_HERO_POSTER_URL");
}

/** Mid-page editorial block still. */
export function storyCampaignPoster(): string {
  return envOr(DEFAULT_STORY_POSTER, "NEXT_PUBLIC_STORY_POSTER_URL");
}