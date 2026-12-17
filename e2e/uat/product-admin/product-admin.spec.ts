import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { addToBag, choose, fillCheckout, payButton, PHOTO, seedProduct, signInAsOwner } from "../support/world";

const openEditor = async (page: Page, name: string) => {
  await page.goto("/admin/catalog");
  await page.getByRole("listitem").filter({ hasText: name }).getByRole("link", { name: "Edit" }).click();
  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
};
const save = async (page: Page) => {
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Product saved").first()).toBeVisible();
  await expect(page.getByText("All changes saved")).toBeVisible();
};

let shopper: Page;

uatJourney(
  {
    folder: __dirname,
    title: "Managing products",
    purpose: "The owner lists a wig with photos and prices, changes it after it has sold, takes it off sale and deletes mistakes.",
  },
  [
    {
      actor: "Owner",
      title: "Signs in and starts a new product",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.goto("/admin/catalog");
        await page.getByRole("link", { name: "New product" }).click();
        await expect(page.getByRole("heading", { name: "New product" })).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Fills in the basics and sees the address shoppers will use",
      run: async ({ page }) => {
        await choose(page, "Product status", "Published");
        await page.getByLabel(/^Name/).fill("Honey Wave");
        await page.getByLabel(/^Description/).fill("Soft honey body wave.");
        await page.getByRole("radio", { name: "Classic" }).or(page.getByRole("button", { name: "Classic" })).first().click();
        await page.getByRole("button", { name: "Mocha brown" }).click();
        await expect(page.getByText("/products/honey-wave", { exact: true })).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Uploads a photo",
      run: async ({ page }) => {
        await page.getByRole("button", { name: /Next: Photos/ }).click();
        await expect(page.getByRole("heading", { name: "Photos" })).toBeVisible();
        await page.locator('input[type="file"]').setInputFiles(PHOTO);
        await expect(page.getByText("Cover", { exact: true })).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Sets lengths, price and stock, then publishes",
      run: async ({ page }) => {
        await page.getByRole("button", { name: /Next: Variants/ }).click();
        await page.getByRole("button", { name: '18"', exact: true }).click();
        await page.getByRole("button", { name: '20"', exact: true }).click();
        await page.getByRole("button", { name: "Create rows" }).click();
        await page.getByLabel("Price (₦)").fill("120000");
        await page.getByLabel("Stock", { exact: true }).fill("4");
        await page.getByRole("button", { name: "Apply to all rows" }).click();
        await page.getByRole("button", { name: /Next: Review/ }).click();
        await page.getByRole("button", { name: "Publish product" }).click();
        await expect(page).toHaveURL(/\/admin\/catalog$/);
        await expect(page.getByRole("listitem").filter({ hasText: "Honey Wave" }).first()).toContainText("stock 8");
      },
    },
    {
      actor: "Shopper",
      title: "Finds it by its colour and puts it in the bag",
      run: async ({ newVisitor }) => {
        shopper = await newVisitor();
        await shopper.goto("/shop?colour=Mocha+brown");
        await expect(shopper.getByRole("article")).toContainText("Honey Wave");
        await addToBag(shopper, "honey-wave");
      },
    },
    {
      actor: "Owner",
      title: "Raises the price while the shopper still has it in the bag",
      run: async ({ page }) => {
        await openEditor(page, "Honey Wave");
        await page.getByLabel("Price (₦)").fill("130000");
        await page.getByRole("button", { name: "Apply to all rows" }).click();
        await save(page);
      },
    },
    {
      actor: "Shopper",
      title: "Is told about the new price before paying it",
      run: async () => {
        await shopper.goto("/checkout");
        await fillCheckout(shopper);
        await expect(payButton(shopper)).toContainText("₦123,500");
        await payButton(shopper).click();
        await expect(shopper.getByText(/Prices changed since you filled your bag/)).toBeVisible();
        await expect(payButton(shopper)).toContainText("₦133,500");
        await payButton(shopper).click();
        await expect(shopper.getByRole("heading", { name: "Pay ₦133,500" })).toBeVisible();
        await shopper.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(shopper.getByText("Order confirmed")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Edits it after the sale and clears the description",
      run: async ({ page }) => {
        await openEditor(page, "Honey Wave");
        await page.getByLabel(/^Description/).fill("");
        await save(page);
        await page.reload();
        await expect(page.getByLabel(/^Description/)).toHaveValue("");
      },
    },
    {
      actor: "Owner",
      title: "Takes it off sale without losing the prices",
      run: async ({ page }) => {
        await openEditor(page, "Honey Wave");
        await choose(page, "Product status", "Draft");
        await save(page);
        const visitor = await page.context().newPage();
        expect((await visitor.goto("/products/honey-wave"))?.status()).toBe(404);
        await visitor.close();
        await openEditor(page, "Honey Wave");
        await choose(page, "Product status", "Published");
        await expect(page.getByText("from ₦130,000").first()).toBeVisible();
        await save(page);
      },
    },
    {
      actor: "Owner",
      title: "Is told why a product that has sold cannot be deleted",
      run: async ({ page }) => {
        await page.goto("/admin/catalog");
        await page.getByRole("listitem").filter({ hasText: "Honey Wave" }).getByRole("button", { name: "Delete" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
        await expect(page.getByText(/referenced by an order/)).toBeVisible();
      },
    },
    {
      actor: "Setup",
      title: "Add a product listed by mistake",
      run: () => seedProduct("mistake", "Mistake", { variants: [{ length: "16", naira: 50_000, stock: 1 }] }),
    },
    {
      actor: "Owner",
      title: "Deletes the mistake and it leaves the shop at once",
      run: async ({ page, newVisitor }) => {
        const visitor = await newVisitor();
        await visitor.goto("/shop");
        await expect(visitor.getByRole("article").filter({ hasText: "Mistake" })).toHaveCount(1);
        await page.goto("/admin/catalog");
        await page.getByRole("listitem").filter({ hasText: "Mistake" }).getByRole("button", { name: "Delete" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
        await expect(page.getByText("Product deleted")).toBeVisible();
        await visitor.goto("/shop");
        await expect(visitor.getByRole("article").filter({ hasText: "Mistake" })).toHaveCount(0);
      },
    },
  ],
);
