import { COLOUR_OPTIONS } from "@/lib/shop-filter-options";

export const WIZARD_STEPS = [
  { id: 1, title: "Basics", subtitle: "Name, look and web address" },
  { id: 2, title: "Photos", subtitle: "Cover and gallery" },
  { id: 3, title: "Variants & pricing", subtitle: "Lengths, prices, stock" },
  { id: 4, title: "Review & publish", subtitle: "Preview and go live" },
] as const;

export const TEXTURES = ["straight", "wavy", "curly"] as const;
export const LACE_TYPES = ["13x4", "13x6", "4x4", "5x5", "none"] as const;

/** The colours shoppers can filter by. */
export const COLOUR_CHIPS = COLOUR_OPTIONS.map((c) => c.value).filter(Boolean);

export const LENGTH_CHIPS = [
  '10"',
  '12"',
  '14"',
  '16"',
  '18"',
  '20"',
  '22"',
  '24"',
] as const;

export const RANGE_COLLECTION_OPTIONS = [
  { slug: "classic", label: "Classic" },
  { slug: "elite", label: "Elite" },
] as const;

export const DENSITY_OPTIONS = ["150%", "180%", "200%", "250%"] as const;

export const NAME_MAX = 200;
export const DESCRIPTION_MAX = 5000;

export const EXAMPLE_WIZARD_BASICS = {
  name: "Amber Body Wave — Lob Edit",
  description:
    "Soft body wave with a salon-fresh finish. Lightweight lace front, pre-plucked hairline, and easy to blend for daily wear.",
  texture: "wavy" as const,
  colour: "Mocha brown",
  laceType: "13x6" as const,
};