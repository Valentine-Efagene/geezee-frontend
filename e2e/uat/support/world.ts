import { expect, type BrowserContext, type Page } from "@playwright/test";
import { sql, urls } from "./stack";

export { sql, urls };
export const OWNER = "owner@geezee.test";
export const PASSWORD = "correct-horse-battery";

// --- Setup: these may use the API or the database ---------------------------------------------------------------

/** Empties the shop and drops the storefront's cached pages. Keeps the owner, collections and delivery areas. */
export async function resetShop() {
  if (sql("select current_database()") !== "geezee_uat") throw new Error("Refusing to wipe another database");
  sql(`
    truncate orders, order_items, order_refunds, journal_entries, journal_lines, locations, products, product_variants,
      product_media, product_collections, product_waitlist, payment_webhook_inbox, shop_settings cascade;
    delete from users where email <> '${OWNER}';
    insert into shop_settings(id,default_delivery_fee_kobo) values ('default',350000);
  `);
  await refreshStorefront();
}

export async function refreshStorefront(slug?: string) {
  const response = await fetch(`${urls.web}/api/revalidate-catalog`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.UAT_OWNER_TOKEN}` },
    body: JSON.stringify({ slug }),
  });
  if (!response.ok) throw new Error(`Could not refresh the storefront: ${response.status}`);
}

type SeedVariant = { length: string; naira: number; stock: number; isDefault?: boolean };

/** Puts a product in the shop without going through the dashboard (which has its own journey). */
export async function seedProduct(
  slug: string,
  name: string,
  options: {
    status?: "draft" | "coming_soon" | "published";
    texture?: string;
    colour?: string;
    laceType?: string;
    collection?: string;
    description?: string;
    variants?: SeedVariant[];
  } = {},
) {
  const response = await fetch(`${urls.api}/admin/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.UAT_OWNER_TOKEN}` },
    body: JSON.stringify({
      slug,
      name,
      description: options.description ?? `${name}, soft and full.`,
      texture: options.texture ?? "wavy",
      colour: options.colour ?? "Jet black",
      laceType: options.laceType ?? "13x6",
      status: options.status ?? "published",
      collectionSlugs: [options.collection ?? "classic"],
      variants: (options.variants ?? []).map((v) => ({
        sku: `${slug}-${v.length}`,
        label: `${v.length}" · 200%`,
        length: `${v.length}"`,
        density: "200%",
        priceKobo: v.naira * 100,
        stock: v.stock,
        isDefault: v.isDefault ?? false,
      })),
    }),
  });
  if (!response.ok) throw new Error(`Could not seed ${slug}: ${await response.text()}`);
  await refreshStorefront(slug);
}

const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
export const PHOTO = { name: "wig.png", mimeType: "image/png", buffer: PIXEL };

/** Sends requests for the photo CDN to the stand-in storage, and keeps outside sites out of the test. */
export async function prepareContext(context: BrowserContext) {
  const fromStorage = async (cdnUrl: string) => {
    const response = await fetch(cdnUrl.replace(urls.media, `${urls.providers}/geezee-uat`));
    return { status: response.status, contentType: "image/png", body: Buffer.from(await response.arrayBuffer()) };
  };
  await context.route(`${urls.media}/**`, async (route) => route.fulfill(await fromStorage(route.request().url())));
  await context.route("**/_next/image?**", async (route) => {
    const source = new URL(route.request().url()).searchParams.get("url") ?? "";
    if (source.startsWith(urls.media)) return route.fulfill(await fromStorage(source));
    if (source.startsWith("http")) return route.fulfill({ contentType: "image/png", body: PIXEL });
    return route.continue();
  });
}

/** The code from the newest email to this address. */
export async function confirmationCode(email: string) {
  for (let i = 0; i < 40; i++) {
    const html = await (await fetch(`${urls.providers}/inbox/${encodeURIComponent(email)}`)).text();
    const code = html.match(/\b(\d{6})\b/)?.[1];
    if (code) return code;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`No email with a code for ${email}`);
}

// --- People: these only use what is on screen ----------------------------------------------------------------------

/** Opens the newest email to this address in another tab, as a person would. */
export async function openInbox(context: BrowserContext, email: string, subject: RegExp) {
  const tab = await context.newPage();
  await expect(async () => {
    await tab.goto(`${urls.providers}/inbox/${encodeURIComponent(email)}`);
    await expect(tab.getByRole("heading", { name: subject })).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 10_000 });
  return tab;
}

export async function readCode(context: BrowserContext, email: string, subject: RegExp) {
  const tab = await openInbox(context, email, subject);
  const code = (await tab.locator("article").innerText()).match(/\b\d{6}\b/)?.[0];
  await tab.close();
  if (!code) throw new Error("The email shows no code");
  return code;
}

export async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

export async function signInAsOwner(page: Page) {
  await signIn(page, OWNER);
  await expect(page).toHaveURL(/\/admin$/);
}

/** Picks an option from one of the site's styled selects. */
export async function choose(page: Page, label: string, option: string) {
  await page.getByLabel(label, { exact: true }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

export const ADDRESS = {
  name: "Ada Obi",
  email: "ada@example.test",
  phone: "08031234567",
  state: "Lagos",
  area: "Lekki",
  street: "12 Admiralty Way",
};

export async function fillCheckout(page: Page, details: Partial<typeof ADDRESS> = {}) {
  const d = { ...ADDRESS, ...details };
  await page.getByLabel("Full name").fill(d.name);
  await page.getByLabel("Email").fill(d.email);
  await page.getByLabel("Phone (WhatsApp)").fill(d.phone);
  await choose(page, "State", d.state);
  await choose(page, "LGA / area", d.area);
  await page.getByLabel("Street address").fill(d.street);
  // Buttons lift 1px on hover, so one whose bottom edge is under the pointer never holds still to be clicked.
  await page.mouse.move(0, 0);
}

export const payButton = (page: Page) => page.getByRole("button", { name: /^Pay / });

export async function addToBag(page: Page, slug: string) {
  await page.goto(`/products/${slug}`);
  await page.getByRole("button", { name: "Add to bag" }).first().click();
  await expect(page.getByRole("heading", { name: /Your bag/ })).toBeVisible();
}
