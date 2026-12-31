import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { addToBag, choose, fillCheckout, payButton, PHOTO, refreshStorefront, seedProduct, signInAsOwner, sql } from "../support/world";

let shopper: Page;

uatJourney(
  {
    folder: __dirname,
    title: "One wig in several colours",
    purpose: "The owner adds a second colour with its own price, stock and photos. Shoppers find it by colour, see the right photos, and the colour stays with it from the bag to the order.",
  },
  [
    {
      actor: "Setup",
      title: "Put one jet black wig in the shop, in two lengths",
      run: () =>
        seedProduct("amber-wave", "Amber Wave", {
          variants: [{ length: "18", naira: 90_000, stock: 5 }, { length: "20", naira: 100_000, stock: 5 }],
        }),
    },
    {
      actor: "Owner",
      title: "Adds mocha brown in the same lengths, with its own price and stock",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.goto("/admin/catalog");
        await page.getByRole("link", { name: /Amber Wave|Edit/ }).first().click();
        await page.getByLabel("Choose photos").setInputFiles(["one", "two", "three"].map((name) => ({ ...PHOTO, name: `${name}.png` })));
        await expect(page.getByLabel(/^Photo \d description/)).toHaveCount(3);
        await expect(page.getByLabel("Colour of photo 1")).toHaveCount(0);
        for (const length of ['18"', '20"']) await page.getByRole("button", { name: length, exact: true }).click();
        await page.getByLabel("Colour", { exact: true }).fill("Mocha brown");
        await page.getByRole("button", { name: "Create rows" }).click();
        const rows = page.getByRole("region", { name: "Variants" }).getByRole("row");
        await expect(rows).toHaveCount(5);
        for (const [i, price, stock] of [[3, "120000", "2"], [4, "130000", "0"]] as const) {
          await expect(rows.nth(i).getByLabel(/^Colour for/)).toHaveValue("Mocha brown");
          await expect(rows.nth(i).getByLabel(/^SKU for/)).toHaveValue(/^amber-wave-mocha-brown-/);
          await rows.nth(i).getByLabel(/^Price for/).fill(price);
          await rows.nth(i).getByLabel(/^Stock for/).fill(stock);
        }
      },
    },
    {
      actor: "Owner",
      title: "Says which colour each photo shows, and saves",
      run: async ({ page }) => {
        for (const [i, text] of ["Black view", "Brown view", "Lace close-up"].entries()) {
          const saved = page.waitForResponse((r) => r.request().method() === "PATCH" && r.url().includes("/media/"));
          await page.getByLabel(`Photo ${i + 1} description`).fill(text);
          await page.getByLabel(`Photo ${i + 1} description`).blur();
          await saved;
        }
        await choose(page, "Colour of photo 1", "Jet black");
        await expect(page.getByLabel("Colour of photo 1")).toContainText("Jet black");
        await choose(page, "Colour of photo 2", "Mocha brown");
        await expect(page.getByLabel("Colour of photo 2")).toContainText("Mocha brown");
        await page.getByRole("button", { name: "Save", exact: true }).click();
        await expect(page.getByText("Product saved")).toBeVisible();
        await page.reload();
        await expect(page.getByLabel("Colour of photo 2")).toContainText("Mocha brown");
        await expect(page.getByLabel("Colour of photo 3")).toContainText("All colours");
        await refreshStorefront("amber-wave");
      },
    },
    {
      actor: "Shopper",
      title: "Switches colour on the product page: the photos, price and stock follow, and the length stays",
      run: async ({ newVisitor }) => {
        shopper = await newVisitor();
        await shopper.goto("/products/amber-wave");
        const colours = shopper.getByRole("group", { name: "Colours" });
        const options = shopper.getByRole("group", { name: "Product options" });
        await expect(colours.getByRole("button", { name: "Jet black" })).toHaveAttribute("aria-pressed", "true");
        await expect(shopper.getByRole("img", { name: "Black view" })).toBeVisible();
        await expect(shopper.getByRole("button", { name: /^Show photo/ })).toHaveCount(2);
        await colours.getByRole("button", { name: "Mocha brown" }).click();
        await expect(shopper.getByRole("img", { name: "Brown view" })).toBeVisible();
        await expect(shopper.getByRole("img", { name: "Black view" })).toHaveCount(0);
        await expect(shopper.getByText('Selected: Mocha brown · 18" · 200%')).toBeVisible();
        await expect(shopper.getByText("2 in stock")).toBeVisible();
        await expect(options.getByRole("button", { name: '20" · 200%, out of stock' })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Filters the shop by mocha brown and lands on that colour",
      run: async () => {
        await shopper.goto("/shop?colour=Mocha+brown");
        await expect(shopper.locator("#main").getByText("wavy · Jet black, Mocha brown")).toBeVisible();
        await shopper.getByRole("link", { name: "Amber Wave" }).last().click();
        await expect(shopper).toHaveURL(/colour=Mocha/);
        await expect(shopper.getByRole("img", { name: "Brown view" })).toBeVisible();
        await shopper.goto("/shop?colour=2+toned+brown");
        await expect(shopper.getByRole("link", { name: "Amber Wave" })).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Buys it. The bag, checkout and order all name the colour",
      run: async () => {
        await addToBag(shopper, "amber-wave?colour=Mocha+brown");
        const bag = shopper.getByRole("dialog", { name: /Your bag/ });
        await expect(bag).toContainText('Mocha brown · 18" · 200%');
        await bag.getByRole("button", { name: /Checkout/ }).click();
        await expect(shopper).toHaveURL(/\/checkout$/);
        await fillCheckout(shopper);
        await expect(shopper.getByRole("region", { name: "Order summary" })).toContainText("Mocha brown");
        await payButton(shopper).click();
        await shopper.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(shopper).toHaveURL(/\/checkout\/complete/);
        await expect(shopper.getByText(/Amber Wave · Mocha brown · 18" · 200% × 1/)).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Sees the colour and its photo on the order",
      run: async ({ page }) => {
        await page.goto(`/admin/orders/${sql("select id from orders limit 1")}`);
        const line = page.getByRole("listitem").filter({ hasText: 'Amber Wave — Mocha brown · 18" · 200% × 1' });
        await expect(line).toBeVisible();
        await expect(line.locator("img")).toHaveCount(1);
      },
    },
  ],
);
