import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { urls } from "../support/stack";
import { ADDRESS, confirmationCode, PASSWORD, seedProduct, signIn, sql } from "../support/world";

const EMAIL = "wish@example.test";
const save = (page: Page, name: string) => page.getByRole("button", { name: `Save ${name} to wishlist` });

uatJourney(
  {
    folder: __dirname,
    title: "Wishlist and sharing",
    purpose: "A shopper saves pieces for later without an account, keeps them after signing in, and can send one to a friend.",
  },
  [
    {
      actor: "Setup",
      title: "Put two wigs in the shop and give a shopper an account",
      run: async () => {
        await seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] });
        await seedProduct("silk-bob", "Silk Bob", { variants: [{ length: "12", naira: 150_000, stock: 5 }] });
        const post = (path: string, body: object) =>
          fetch(`${urls.apiDirect}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        await post("/auth/sign-up", { email: EMAIL, password: PASSWORD, phone: ADDRESS.phone, givenName: "Ada", familyName: "Obi" });
        await post("/auth/confirm-email", { email: EMAIL, code: await confirmationCode(EMAIL) });
      },
    },
    {
      actor: "Shopper",
      title: "Saves both pieces without an account and finds them after reloading",
      run: async ({ page }) => {
        await page.goto("/wishlist");
        await expect(page.getByText("Nothing saved yet")).toBeVisible();
        await page.goto("/shop");
        await save(page, "Amber Wave").click();
        await expect(save(page, "Amber Wave")).toHaveAttribute("aria-pressed", "true");
        await page.goto("/products/silk-bob");
        await save(page, "Silk Bob").first().click();
        await page.goto("/wishlist");
        await expect(page.getByRole("article")).toHaveCount(2);
        await expect(page.getByRole("article").first()).toContainText("Silk Bob");
      },
    },
    {
      actor: "Shopper",
      title: "Copies a link to one of them",
      run: async ({ page, context }) => {
        await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await page.goto("/products/silk-bob");
        await page.evaluate(() => Object.defineProperty(navigator, "share", { value: undefined, configurable: true }));
        await page.getByRole("button", { name: "Share" }).click();
        await expect(page.getByText("Link copied")).toBeVisible();
        expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/products\/silk-bob$/);
      },
    },
    {
      actor: "Shopper",
      title: "Signs in and the pieces move to the account",
      run: async ({ page }) => {
        await signIn(page, EMAIL);
        await expect(page).toHaveURL(/\/dashboard$/);
        await page.getByRole("link", { name: "Wishlist" }).first().click();
        await expect(page.getByRole("article")).toHaveCount(2);
        expect(sql("select count(*) from wishlist_items")).toBe("2");
      },
    },
    {
      actor: "Shopper",
      title: "Removes one, and it stays removed",
      run: async ({ page }) => {
        await save(page, "Silk Bob").click();
        await expect(page.getByRole("article")).toHaveCount(1);
        await expect.poll(() => sql("select count(*) from wishlist_items")).toBe("1");
        await page.reload();
        await expect(page.getByRole("article")).toHaveCount(1);
        await expect(page.getByRole("article")).toContainText("Amber Wave");
      },
    },
    {
      actor: "Shopper",
      title: "Is told when a change could not be saved",
      run: async ({ page }) => {
        await page.route("**/wishlist/*", (route) => (route.request().method() === "DELETE" ? route.abort() : route.continue()));
        await save(page, "Amber Wave").click();
        await expect(page.getByText("Could not update your wishlist. Try again.")).toBeVisible();
        await expect(page.getByRole("article")).toHaveCount(1);
      },
    },
  ],
);
