const LABELS: Record<string, string> = {
  classic: "Classic",
  elite: "Elite",
};

/** First known range slug for product eyebrows (GHG-style). */
export function primaryCollectionEyebrow(
  slugs: string[] | null | undefined,
): string | null {
  const list = slugs ?? [];
  for (const key of ["elite", "classic"] as const) {
    if (list.includes(key)) return LABELS[key];
  }
  const first = list[0];
  if (!first) return null;
  if (first === "all-wigs") return null;
  return LABELS[first] ?? first.replace(/-/g, " ");
}

export function shopHeadingForCollection(slug: string | undefined): {
  title: string;
  subtitle: string;
} {
  if (slug === "classic") {
    return {
      title: "Classic",
      subtitle: "Everyday elevation — natural textures and ready lengths.",
    };
  }
  if (slug === "elite") {
    return {
      title: "Elite",
      subtitle: "Premium finishes and statement drops.",
    };
  }
  return { title: "Shop", subtitle: "Wigs and lace units." };
}