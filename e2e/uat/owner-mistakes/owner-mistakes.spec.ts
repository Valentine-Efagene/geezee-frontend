import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { urls } from "../support/stack";
import { addToBag, choose, fillCheckout, payButton, PHOTO, seedProduct, signInAsOwner, sql } from "../support/world";

const stock = () => sql("select stock from product_variants where sku='amber-wave-18'");
const save = (page: Page) => page.getByRole("button", { name: /^Save/ }).filter({ visible: true }).first().click();
const pickRefundOrder = async (page: Page) => {
  await page.goto("/admin/finance/refunds");
  await page.getByText("Select order…").click();
  await page.getByRole("option").first().getByRole("button").click();
};
/** The form shows what is left when an order is picked, so pick it again once the money has gone. */
const paystackFinishes = async (page: Page) => {
  await expect(page.getByText(/Sent to Paystack/)).toBeVisible();
  expect(await (await fetch(`${urls.providers}/refunds/finish`)).json()).toEqual({ finished: 1 });
  await pickRefundOrder(page);
};

uatJourney(
  {
    folder: __dirname,
    title: "When the owner makes a mistake",
    purpose: "Unfinished products cannot go live, each message says what to fix, and editing never undoes a sale.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop with five in stock",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Owner",
      title: "Tries to skip the name, collection and colour of a new product",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.goto("/admin/catalog/new");
        await choose(page, "Product status", "Published");
        await expect(page.getByText("Name is required.")).toBeVisible();
        await expect(page.getByText("Fix the highlighted fields to continue")).toBeVisible();
        const next = page.getByRole("button", { name: /Next: Photos/ });
        if (await next.isEnabled()) await next.click();
        await expect(page.getByRole("heading", { name: "The basics" })).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Types a web address with spaces and is told what is allowed",
      run: async ({ page }) => {
        await page.getByLabel(/^Name/).fill("Test Curl");
        await page.getByRole("button", { name: "Classic", exact: true }).click();
        await page.getByLabel(/^Colour/).fill("Jet black");
        await page.getByRole("button", { name: "Edit manually" }).click();
        await page.getByLabel("Web address").fill("test curl");
        const next = page.getByRole("button", { name: /Next: Photos/ });
        if (await next.isEnabled()) await next.click();
        await expect(page.getByRole("heading", { name: "The basics" })).toBeVisible();
        await page.getByLabel("Web address").fill("amber-wave");
        await next.click();
        await expect(page.getByText(/already|taken|in use/i).first()).toBeVisible();
        await page.getByLabel("Web address").fill("test-curl");
        await next.click();
        await expect(page.getByRole("heading", { name: "Photos" })).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Cannot publish without a photo, lengths or a price",
      run: async ({ page }) => {
        await page.getByRole("button", { name: /Next: Variants/ }).click();
        await expect(page.getByText("Add at least one product photo")).toBeVisible();
        await page.getByLabel("Choose photos").setInputFiles(PHOTO);
        await expect(page.getByLabel("Photo 1 description")).toBeVisible();
        await page.getByRole("button", { name: /Next: Variants/ }).click();
        await page.getByRole("button", { name: "Create rows" }).click();
        await expect(page.getByText("Select at least one length")).toBeVisible();
        await expect(page.getByText("Add at least one variant")).toBeVisible();
        await page.getByRole("button", { name: '18"', exact: true }).click();
        await page.getByRole("button", { name: "Create rows" }).click();
        await page.getByRole("button", { name: /Next: Review/ }).click();
        await expect(page.getByText(/thing to fix before you continue/)).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Goes back to change the name, then keeps it as a draft no shopper can see",
      run: async ({ page, newVisitor }) => {
        await page.getByLabel(/^Price for/).fill("70000");
        await page.getByRole("button", { name: /Next: Review/ }).click();
        await expect(page.getByRole("heading", { name: "Review and publish" })).toBeVisible();
        await expect(page.getByText(/out of stock/)).toBeVisible();
        await page.getByRole("button", { name: "Edit" }).first().click();
        await page.getByLabel(/^Name/).fill("Test Curl Two");
        for (const step of [/Next: Photos/, /Next: Variants/, /Next: Review/]) await page.getByRole("button", { name: step }).click();
        await choose(page, "Product status", "Draft");
        await page.getByRole("button", { name: "Save as draft" }).last().click();
        await expect(page).toHaveURL(/\/admin\/catalog$/);
        const shopper = await newVisitor();
        expect((await shopper.goto("/products/test-curl"))!.status()).toBe(404);
      },
    },
    {
      actor: "Owner",
      title: "Opens the wig on sale to edit it, and a shopper buys one meanwhile",
      run: async ({ page, newVisitor }) => {
        await page.goto(`/admin/catalog/${sql("select id from products where slug='amber-wave'")}/edit`);
        await expect(page.getByLabel(/^Stock for/)).toHaveValue("5");
        const shopper = await newVisitor();
        await addToBag(shopper, "amber-wave");
        await shopper.goto("/checkout");
        await fillCheckout(shopper);
        await payButton(shopper).click();
        await shopper.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(shopper.getByText("Order confirmed")).toBeVisible();
        expect(stock()).toBe("4");
      },
    },
    {
      actor: "Owner",
      title: "Saves a new description, and the sale still counts",
      run: async ({ page }) => {
        await page.getByLabel(/^Description/).fill("Soft waves for every day.");
        await save(page);
        await expect(page.getByText("Product saved")).toBeVisible();
        expect(stock()).toBe("4");
      },
    },
    {
      actor: "Owner",
      title: "Changes the stock after another sale and is asked to look again first",
      run: async ({ page }) => {
        await page.reload();
        await expect(page.getByLabel(/^Stock for/)).toHaveValue("4");
        sql("update product_variants set stock=3 where sku='amber-wave-18'");
        await page.getByLabel(/^Stock for/).fill("10");
        await save(page);
        await expect(page.getByText(/changed to 3 while you were editing/)).toBeVisible();
        expect(stock()).toBe("3");
        await page.reload();
        await page.getByLabel(/^Stock for/).fill("10");
        await save(page);
        await expect.poll(stock).toBe("10");
      },
    },
    {
      actor: "Owner",
      title: "Submits a refund with no amount, then keeps back 10% for restocking",
      run: async ({ page }) => {
        await pickRefundOrder(page);
        await expect(page.getByText(/Product remaining: ₦90,000/)).toBeVisible();
        const record = page.getByRole("button", { name: "Send refund" });
        await record.click();
        await expect(page.getByText(/Choose a product refund/)).toBeVisible();
        await page.getByLabel(/less the restocking %/).click();
        await record.click();
        await expect(page.getByText(/Enter a restocking %/)).toBeVisible();
        await page.getByLabel(/Product restocking %/).fill("10");
        await page.getByLabel("Note").fill("Box opened");
        await record.click();
        await paystackFinishes(page);
        await expect(page.getByText(/Product remaining: ₦9,000/)).toBeVisible();
        await page.getByLabel("Refund full remaining product").click();
        await expect(page.getByText("Amount to refund: ₦9,000.00")).toBeVisible();
        await record.click();
        await paystackFinishes(page);
        await expect(page.getByText(/Product remaining: ₦0/)).toBeVisible();
      },
    },
  ],
);
