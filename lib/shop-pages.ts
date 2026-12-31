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

/** What the returns policy came with, before the sentence below replaced it. */
const OLD_FEE_SENTENCE =
  /(?:\s|&nbsp;)*We may deduct a (?:\{\{restockingFee\}\}|restocking fee) to cover the cost of the transaction\./g;

const feeSentence = (fee: string) =>
  `<p>For change-of-mind returns, we deduct a ${fee}. If we sent the wrong item or a defective unit, we will not deduct a restocking fee.</p>`;

const plainText = (html: string) => html.replace(/<[^>]*>|&nbsp;/g, " ").trim();

/** Puts the fee after the paragraph on approved returns, or as near to it as the owner's text allows. */
function addToRefunds(body: string, sentence: string) {
  const headings = [...body.matchAll(/<h([23])>[\s\S]*?<\/h\1>/g)];
  const at = headings.findIndex(([heading]) => /^refunds?\b/i.test(plainText(heading)));
  if (at < 0) return `${body}<h2>Refunds</h2>${sentence}`;
  const start = headings[at]!.index + headings[at]![0].length;
  const section = body.slice(start, headings[at + 1]?.index);
  const paragraphs = [...section.matchAll(/<p>[\s\S]*?<\/p>/g)];
  const after =
    paragraphs.find(([p]) => plainText(p).startsWith("Once we receive and inspect an approved return")) ??
    paragraphs[0];
  const end = start + (after ? after.index + after[0].length : 0);
  return body.slice(0, end) + sentence + body.slice(end);
}

/** Shoppers read about a restocking fee only while the shop charges one. */
function fillRestockingFee({ slug, body }: Pick<ShopPage, "slug" | "body">, percent: number | null) {
  if (!percent) {
    return body.replace(OLD_FEE_SENTENCE, "").replace(/(?:\s|&nbsp;)*\{\{restockingFee\}\}/g, "");
  }
  const fee = `restocking fee of ${percent}% of the product price`;
  if (slug === "returns") {
    const rest = body.replace(OLD_FEE_SENTENCE, "");
    // Otherwise the owner has put the fee in their own words.
    if (!/restocking/i.test(rest)) return addToRefunds(rest, feeSentence(fee));
    return rest.replaceAll("{{restockingFee}}", fee);
  }
  return body.replaceAll("{{restockingFee}}", fee);
}

/** Puts live details where the text asks for them. */
export function fillPage(page: Pick<ShopPage, "slug" | "body">, live: LiveDetails) {
  const list = (items: string[]) =>
    `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  const lists: Record<string, string> = {
    deliveryTimes: list(live.deliveryTimes),
    returnExclusions: list(live.returnExclusions),
  };
  return fillRestockingFee(page, live.restockingPercent)
    .replace(
      /<p>\s*\{\{(deliveryTimes|returnExclusions)\}\}\s*<\/p>|\{\{(deliveryTimes|returnExclusions)\}\}/g,
      (_, alone, inline) => lists[alone ?? inline]!,
    )
    .replace(/\{\{messageUs\}\}/g, () => messageUs(live));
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
