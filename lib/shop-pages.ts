/** Words for these come from the API, where the owner edits them under Shop content. */
export type ShopPage = {
  slug: string;
  summary: string;
  /** Safe HTML: the API removes anything but simple formatting. */
  body: string;
  /** A date such as 2026-12-30. */
  updatedOn: string;
};

export type TextureTile = {
  texture: "straight" | "wavy" | "curly";
  /** Null while the picture that comes with the site is used. */
  imageUrl: string | null;
  alt: string;
  description: string;
};

export type ShopContent = { pages: ShopPage[]; textureTiles: TextureTile[] };

export const POLICIES = [
  { slug: "shipping-delivery", title: "Shipping & delivery" },
  { slug: "returns", title: "Returns & refunds" },
  { slug: "privacy", title: "Privacy policy" },
  { slug: "terms", title: "Terms of service" },
] as const;

export type Policy = (typeof POLICIES)[number];

export const HELP_PAGES = [
  { slug: "about", title: "About" },
  { slug: "faq", title: "FAQ" },
  { slug: "cancellations", title: "Cancellations" },
] as const;

export type HelpPage = (typeof HELP_PAGES)[number];

export function shopPage(content: ShopContent | null, slug: string) {
  return content?.pages.find((p) => p.slug === slug) ?? null;
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type LiveDetails = {
  deliveryTimes: string[];
  returnExclusions: string[];
  /** Null until the owner sets one. */
  restockingPercent: number | null;
  whatsappUrl: string | null;
  contactEmail: string | null;
};

/** Puts live details where the text asks for them. */
export function fillPage(body: string, live: LiveDetails) {
  const list = (items: string[]) =>
    `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  const lists: Record<string, string> = {
    deliveryTimes: list(live.deliveryTimes),
    returnExclusions: list(live.returnExclusions),
  };
  const words: Record<string, string> = {
    messageUs: messageUs(live),
    restockingFee:
      live.restockingPercent === null
        ? "restocking fee"
        : `restocking fee of ${live.restockingPercent}% of the product price`,
  };
  return body
    .replace(
      /<p>\s*\{\{(deliveryTimes|returnExclusions)\}\}\s*<\/p>|\{\{(deliveryTimes|returnExclusions)\}\}/g,
      (_, alone, inline) => lists[alone ?? inline]!,
    )
    .replace(/\{\{(messageUs|restockingFee)\}\}/g, (_, name) => words[name]!);
}

/** WhatsApp when the shop has a number, email otherwise. */
function messageUs({ whatsappUrl, contactEmail }: LiveDetails) {
  if (whatsappUrl) return `<a href="${escapeHtml(whatsappUrl)}">Message us on WhatsApp</a>`;
  if (contactEmail) {
    const email = escapeHtml(contactEmail);
    return `Email us at <a href="mailto:${email}">${email}</a>`;
  }
  return '<a href="/contact">Contact us</a>';
}

export function formatPolicyDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
