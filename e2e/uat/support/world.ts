import { expect, type BrowserContext, type Page } from "@playwright/test";
import { createHmac } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { actionsLog, sql, stack, urls } from "./stack";

export { sql, urls };
export const OWNER = "owner@geezee.test";
export const PASSWORD = "correct-horse-battery";

/** The owner's browser, signed in. */
export const ownerSessionFile = (slot: number) => join(dirname(actionsLog), `owner-session-${slot}.json`);
const ownerSession = ownerSessionFile(stack.slot);
const ownerToken = () => process.env[`UAT_OWNER_TOKEN_${stack.slot}`];

/** The six digits an authenticator app shows for this key. `later` looks ahead, since each code works once. */
export function appCode(key: string, later = 0) {
  const bits = [...key].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("");
  const secret = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
  const step = Buffer.alloc(8);
  step.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + later));
  const hash = createHmac("sha1", secret).update(step).digest();
  return String((hash.readUInt32BE(hash[19] & 15) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

// --- Setup: these may use the API or the database ---------------------------------------------------------------

/** Empties the shop and drops the storefront's cached pages. Keeps the owner, collections and delivery areas. */
export async function resetShop() {
  if (sql("select current_database()") !== stack.database) throw new Error("Refusing to wipe another database");
  sql(`
    truncate orders, order_cancellations, order_items, order_refunds, journal_entries, journal_lines, locations, products, product_variants,
      product_media, product_collections, product_waitlist, payment_webhook_inbox, shop_settings,
      product_reviews, wishlist_items cascade;
    delete from users where email <> '${OWNER}';
    delete from sales;
    delete from payment_plans where kind <> 'full';
    insert into shop_settings(id,default_delivery_fee_kobo) values ('default',350000);
  `);
  await fetch(`${urls.providers}/reset`);
  await setApiDown(false);
  await refreshStorefront();
}

/** Cuts the site off from the API, as in an outage, and brings it back. */
export const setApiDown = (down: boolean) => fetch(`${urls.api}/__uat/${down ? "down" : "up"}`);

export async function refreshStorefront(slug?: string) {
  const response = await fetch(`${urls.web}/api/revalidate-catalog`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${ownerToken()}` },
    body: JSON.stringify({ slug }),
  });
  if (!response.ok) throw new Error(`Could not refresh the storefront: ${response.status}`);
}

type SeedVariant = { length: string; naira: number; stock: number; isDefault?: boolean };

/** 40% today, 30% after 30 days and 30% after 60, with 7 days' grace and a 10% cancellation fee. */
export async function seedPlan(name = "Pay over 2 months") {
  const response = await fetch(`${urls.apiDirect}/admin/payment-plans`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${ownerToken()}` },
    body: JSON.stringify({
      name, kind: "installment", active: true, allProducts: true, graceDays: 7, cancellationFeeBps: 1000, productIds: [],
      steps: [{ percentBps: 4000, daysAfter: 0 }, { percentBps: 3000, daysAfter: 30 }, { percentBps: 3000, daysAfter: 60 }],
    }),
  });
  if (!response.ok) throw new Error(`Could not add the plan: ${await response.text()}`);
}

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
    isNewSeason?: boolean;
    variants?: SeedVariant[];
  } = {},
) {
  const response = await fetch(`${urls.apiDirect}/admin/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${ownerToken()}` },
    body: JSON.stringify({
      slug,
      name,
      isNewSeason: options.isNewSeason ?? false,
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
  // A stand-in for Google's button. It picks the account the test names in localStorage.
  await context.route("https://accounts.google.com/**", (route) => route.fulfill({
    contentType: "text/javascript",
    body: `window.google = { accounts: { id: {
      initialize(options) { this.callback = options.callback; },
      renderButton(parent) {
        const button = Object.assign(document.createElement("button"), { type: "button", textContent: "Continue with Google" });
        button.style.minHeight = "40px";
        button.onclick = () => this.callback({ credential: localStorage.getItem("uat_google_token") });
        parent.replaceChildren(button);
      },
    } } };`,
  }));
  await context.route("**/_next/image?**", async (route) => {
    const source = new URL(route.request().url()).searchParams.get("url") ?? "";
    if (source.startsWith(urls.media)) return route.fulfill(await fromStorage(source));
    if (source.startsWith("http")) return route.fulfill({ contentType: "image/png", body: PIXEL });
    return route.continue();
  });
}

/** The code from the newest email to this address. */
export async function confirmationCode(email: string, inbox = urls.providers) {
  for (let i = 0; i < 40; i++) {
    const html = await (await fetch(`${inbox}/inbox/${encodeURIComponent(email)}`)).text();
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

/**
 * The first journey signs the owner in on screen. Later ones start already signed in, as the owner's own phone would,
 * because the shop allows five sign-ins per account in 15 minutes.
 */
export async function signInAsOwner(page: Page) {
  const saved = existsSync(ownerSession) ? readFileSync(ownerSession, "utf8") : "";
  if (saved) {
    await page.goto("/login");
    await page.evaluate((session) => localStorage.setItem("geezee_auth", session), saved);
    await page.goto("/admin");
  } else {
    await signIn(page, OWNER);
    await page.getByLabel("Code from your app").fill(appCode(process.env[`UAT_OWNER_KEY_${stack.slot}`]!, 1));
    await page.getByRole("button", { name: "Sign in" }).click();
  }
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Recent orders" })).toBeVisible();
  writeFileSync(ownerSession, await page.evaluate(() => localStorage.getItem("geezee_auth") ?? ""));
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

/** The address form a signed-in customer sees. Their name and phone are already filled in. */
export async function fillAddress(page: Page, details: Partial<Pick<typeof ADDRESS, "state" | "area" | "street">> = {}) {
  const d = { ...ADDRESS, ...details };
  await choose(page, "State", d.state);
  await choose(page, "LGA", d.area);
  await page.getByLabel("Street address").fill(d.street);
  await page.mouse.move(0, 0);
}

export const payButton = (page: Page) => page.getByRole("button", { name: /^Pay / });

export async function addToBag(page: Page, slug: string) {
  await page.goto(`/products/${slug}`);
  await page.getByRole("button", { name: "Add to bag" }).first().click();
  await expect(page.getByRole("heading", { name: /Your bag/ })).toBeVisible();
}

/** A line of a money statement, on the finance summary or an order: its label, amount and note. */
export const statementLine = (page: Page, label: string) =>
  page.getByRole("term").filter({ hasText: new RegExp(`^${label}$`) }).locator("..");
