import { expect } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { DESKTOP, PHONE } from "../support/usability";
import { addToBag, seedProduct } from "../support/world";

uatJourney(
  {
    folder: __dirname,
    title: "Home page, bag and menus",
    purpose: "A shopper gets around from the home page, menus and footer, and can change their mind about the bag.",
  },
  [
    {
      actor: "Setup",
      title: "Put two wigs in the shop, one with only two left",
      run: async () => {
        await seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 2 }] });
        await seedProduct("silk-bob", "Silk Bob", { collection: "elite", isNewSeason: true, texture: "straight", variants: [{ length: "12", naira: 150_000, stock: 5 }] });
      },
    },
    {
      actor: "Shopper",
      title: "Sees the pieces on the home page and opens one",
      run: async ({ page }) => {
        await page.goto("/");
        // Nothing is featured and nothing is curly, so neither gets an empty section.
        await expect(page.getByRole("heading", { name: "Featured edits" })).toHaveCount(0);
        await expect(page.getByRole("main").getByRole("link", { name: /Curly/ })).toHaveCount(0);
        await page.getByRole("link", { name: "Silk Bob" }).last().click();
        await expect(page.getByRole("heading", { name: "Silk Bob", level: 1 })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Adds both and cannot ask for more than are in stock",
      run: async ({ page }) => {
        await addToBag(page, "silk-bob");
        await addToBag(page, "amber-wave");
        await page.goto("/cart");
        const row = page.getByRole("listitem").filter({ has: page.getByRole("link", { name: "Amber Wave" }) });
        const quantity = row.getByRole("spinbutton");
        await quantity.fill("9");
        await quantity.blur();
        await expect(quantity).toHaveValue("2");
        await expect(row.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
        await expect(page.getByRole("main")).toContainText("₦330,000");
      },
    },
    {
      actor: "Shopper",
      title: "Finds the same bag after closing the tab",
      run: async ({ page, context }) => {
        const again = await context.newPage();
        await again.goto("/cart");
        await expect(again.getByRole("main")).toContainText("₦330,000");
        await again.close();
        await page.bringToFront();
      },
    },
    {
      actor: "Shopper",
      title: "Lowers one, removes the other, then empties the bag",
      run: async ({ page }) => {
        const row = (name: string) => page.getByRole("listitem").filter({ has: page.getByRole("link", { name }) });
        await row("Amber Wave").getByRole("button", { name: "Decrease quantity" }).click();
        await expect(page.getByRole("main")).toContainText("₦240,000");
        await row("Silk Bob").getByRole("button", { name: "Remove" }).click();
        await expect(page.getByRole("main")).toContainText("₦90,000");
        await row("Amber Wave").getByRole("button", { name: "Remove" }).click();
        await expect(page.getByText("Your bag is empty")).toBeVisible();
        await page.getByRole("button", { name: "Shop now" }).click();
        await expect(page).toHaveURL(/\/shop$/);
      },
    },
    {
      actor: "Shopper",
      title: "Sees prices in another currency, and back in naira",
      run: async ({ page }) => {
        const control = page.locator("header").getByRole("button", { name: /₦|NGN/ }).first();
        await control.click();
        const other = page.getByRole("option").filter({ hasNotText: "Nigeria" }).first();
        await other.click();
        await expect(page.getByRole("note")).toContainText("You pay in naira");
        await expect(page.getByRole("note")).toContainText("within Nigeria only");
        const card = page.getByRole("article").filter({ hasText: "Silk Bob" });
        await expect(card).not.toContainText("₦150,000");
        await page.locator("header button[aria-haspopup=listbox]:visible").click();
        await page.getByRole("option", { name: /Nigeria/ }).click();
        await expect(card).toContainText("₦150,000");
        await expect(page.getByRole("note")).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Closes the currency list with Escape, and by clicking elsewhere",
      run: async ({ page }) => {
        const control = page.locator("header button[aria-haspopup=listbox]:visible");
        await control.click();
        await expect(page.getByRole("listbox")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(page.getByRole("listbox")).toHaveCount(0);
        await expect(control).toBeFocused();
        await control.click();
        await page.getByRole("heading", { level: 1 }).click();
        await expect(page.getByRole("listbox")).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Every link in the menu and footer opens a real page",
      run: async ({ page }) => {
        await page.goto("/");
        const links = await page.locator("header a[href^='/'], footer a[href^='/'], main a[href^='/']").evaluateAll((all) => [
          ...new Set(all.map((a) => a.getAttribute("href")!)),
        ]);
        expect(links.length).toBeGreaterThan(12);
        for (const link of links) {
          const response = await page.goto(link);
          expect(response?.status(), link).toBe(200);
          await expect(page.locator("h1:visible"), link).toHaveCount(1);
        }
      },
    },
    {
      actor: "Shopper",
      title: "Follows old policy addresses and lands on the right policy",
      run: async ({ page }) => {
        for (const [from, to] of [
          ["/shipping", "/policies/shipping-delivery"],
          ["/returns", "/policies/returns"],
          ["/exchanges", "/policies/returns"],
          ["/privacy", "/policies/privacy"],
          ["/terms", "/policies/terms"],
        ]) {
          for (const size of [DESKTOP, PHONE]) {
            await page.setViewportSize(size);
            await page.goto(from);
            await expect(page).toHaveURL(new RegExp(`${to}$`));
            await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
          }
        }
      },
    },
  ],
);
