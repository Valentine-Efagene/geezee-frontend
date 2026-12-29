import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { PHOTO, seedProduct, signInAsOwner } from "../support/world";

const captions = (page: Page) =>
  page.getByLabel(/^Photo \d description/).evaluateAll((fields) => fields.map((f) => (f as HTMLTextAreaElement).value));

uatJourney(
  {
    folder: __dirname,
    title: "Product photos",
    purpose: "The owner adds several photos, chooses the cover and the order, and shoppers can look through them.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop without photos",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Owner",
      title: "Uploads three photos at once",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.goto("/admin/catalog");
        await page.getByRole("link", { name: /Amber Wave|Edit/ }).first().click();
        await page.getByLabel("Choose photos").setInputFiles(["one", "two", "three"].map((name) => ({ ...PHOTO, name: `${name}.png` })));
        await expect(page.getByLabel(/^Photo \d description/)).toHaveCount(3);
      },
    },
    {
      actor: "Owner",
      title: "Describes each photo, for shoppers who cannot see them",
      run: async ({ page }) => {
        for (const [i, text] of ["Front", "Side", "Back"].entries()) {
          const saved = page.waitForResponse((r) => r.request().method() === "PATCH" && r.url().includes("/media/"));
          await page.getByLabel(`Photo ${i + 1} description`).fill(text);
          await page.getByLabel(`Photo ${i + 1} description`).blur();
          expect((await saved).ok()).toBe(true);
        }
        await expect.poll(() => captions(page)).toEqual(["Front", "Side", "Back"]);
      },
    },
    {
      actor: "Owner",
      title: "Moves one down, makes the back view the cover, and removes the side view",
      run: async ({ page }) => {
        await page.getByRole("button", { name: "Down" }).first().click();
        await expect.poll(() => captions(page)).toEqual(["Side", "Front", "Back"]);
        await page.getByRole("button", { name: "Set as cover" }).last().click();
        await expect.poll(async () => (await captions(page))[0]).toBe("Back");
        await expect(page.getByRole("button", { name: "Set as cover" }).first()).toBeEnabled();
        const side = page.getByRole("listitem").filter({ has: page.getByText("Side", { exact: true }) }).filter({ has: page.getByRole("button", { name: "Remove" }) });
        await side.getByRole("button", { name: "Remove" }).click();
        await expect.poll(async () => (await captions(page)).sort()).toEqual(["Back", "Front"]);
      },
    },
    {
      actor: "Owner",
      title: "Still sees that order after reloading",
      run: async ({ page }) => {
        await page.reload();
        await expect(page.getByLabel(/^Photo \d description/)).toHaveCount(2);
        expect(await captions(page)).toEqual(["Back", "Front"]);
      },
    },
    {
      actor: "Shopper",
      title: "Looks through both photos on the product page",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.goto("/products/amber-wave");
        await expect(page.getByRole("img", { name: "Back" })).toBeVisible();
        await page.getByRole("button", { name: "Next photo" }).click();
        await expect(page.getByRole("img", { name: "Front" })).toBeVisible();
        await page.getByRole("button", { name: "Previous photo" }).click();
        await expect(page.getByRole("img", { name: "Back" })).toBeVisible();
        await page.getByRole("button", { name: "Show photo 2" }).click();
        await expect(page.getByRole("img", { name: "Front" })).toBeVisible();
      },
    },
  ],
);
