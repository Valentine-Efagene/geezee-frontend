import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { expectUsable, watchErrors } from "../support/usability";
import { fillCheckout, payButton, seedPlan, seedProduct, signInAsOwner, sql } from "../support/world";

let shopper: Page;

/** The shop's pages are kept for 30 seconds, and refreshed when a sale is saved. */
const shows = (page: Page, path: string, text: string | RegExp) =>
  expect(async () => {
    await page.goto(path);
    await expect(page.getByText(text).first()).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 45_000 });

uatJourney(
  {
    folder: __dirname,
    title: "Sales",
    purpose:
      "The owner takes a percentage or an amount off chosen wigs, for every way to pay or only one. Shoppers see the old and new price, and pay the new one.",
  },
  [
    {
      actor: "Setup",
      title: "Put two wigs and an installment plan in the shop",
      run: async () => {
        await seedProduct("ruby-curl", "Ruby Curl", {
          variants: [{ length: "18", naira: 100_000, stock: 5 }, { length: "20", naira: 120_000, stock: 5 }],
        });
        await seedProduct("plain-bob", "Plain Bob", { variants: [{ length: "12", naira: 60_000, stock: 5 }] });
        await seedPlan();
      },
    },
    {
      actor: "Owner",
      title: "Is told about a discount as big as the price, and a missing last day",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.goto("/admin/sales/new");
        await page.getByLabel("Name").fill("New year");
        await page.getByRole("group", { name: "Unit for Plain Bob" }).getByRole("button", { name: "Naira" }).click();
        await page.getByLabel("Take off Plain Bob").fill("60000");
        await page.getByRole("button", { name: "Save and start" }).click();
        await expect(page.getByText("This is as much as the price")).toBeVisible();
        await expect(page.getByText("Choose the last day")).toBeVisible();
        await page.getByLabel("Take off Plain Bob").fill("");
      },
    },
    {
      actor: "Owner",
      title: "Takes 10% off Ruby Curl for paying in full, and ₦30,000 off its longer length, and starts the sale",
      run: async ({ page }) => {
        await page.getByLabel("Last day").fill(sql("select (now() at time zone 'Africa/Lagos')::date + 3"));
        await page.getByLabel("Discounts for").click();
        await page.getByRole("option", { name: "Pay in full" }).click();
        await page.getByLabel("Take off Ruby Curl", { exact: true }).fill("10");
        await expect(page.getByText("₦90,000 to ₦108,000")).toBeVisible();
        await page.getByRole("button", { name: "2 options of Ruby Curl" }).click();
        await page.getByRole("group", { name: /Unit for Ruby Curl, 20/ }).getByRole("button", { name: "Naira" }).click();
        await page.getByLabel(/Take off Ruby Curl, 20/).fill("30,000");
        await page.getByRole("button", { name: "Save and start" }).click();
        await expect(page.getByText("On now")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Sees both prices in the shop, and that installments cost the usual price",
      run: async ({ newVisitor }) => {
        shopper = await newVisitor();
        await shows(shopper, "/shop", "₦90,000");
        const card = shopper.getByRole("article").filter({ hasText: "Ruby Curl" });
        await expect(card.locator("s")).toHaveText("₦100,000");
        await shows(shopper, "/products/ruby-curl", "₦90,000");
        await expect(shopper.getByText("₦100,000 in all")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Compares both ways to pay at checkout, and pays the sale price in full",
      run: async () => {
        await shopper.getByRole("button", { name: "Add to bag" }).first().click();
        await shopper.goto("/checkout");
        await fillCheckout(shopper);
        await expect(payButton(shopper)).toContainText("₦93,500");
        await shopper.getByRole("radio").nth(1).check();
        await expect(shopper.getByText("₦103,500").first()).toBeVisible();
        await shopper.getByRole("radio").first().check();
        await payButton(shopper).click();
        await expect(shopper.getByRole("heading", { name: "Pay ₦93,500" })).toBeVisible();
        await shopper.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(shopper.getByText("Order confirmed")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Sees the usual price on the order, then ends the sale",
      run: async ({ page }) => {
        await page.goto(`/admin/orders/${sql("select id from orders order by created_at desc limit 1")}`);
        await expect(page.getByText("Sale, usually ₦100,000")).toBeVisible();
        await page.goto("/admin/sales");
        await page.getByRole("link", { name: "New year" }).click();
        await page.getByLabel("Last day").fill(sql("select (now() at time zone 'Africa/Lagos')::date + 5"));
        await page.getByRole("button", { name: "Save sale" }).click();
        await expect(page.getByText("Sale saved")).toBeVisible();
        await page.getByRole("link", { name: "New year" }).click();
        await page.getByRole("button", { name: "End sale" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "End sale" }).click();
        await expect(page.getByText("Ended", { exact: true })).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Drafts another sale, then deletes it",
      run: async ({ page }) => {
        await page.getByRole("link", { name: "New sale" }).click();
        await page.getByLabel("Name").fill("Easter");
        await page.getByLabel("Last day").fill(sql("select (now() at time zone 'Africa/Lagos')::date + 9"));
        await page.getByLabel("Take off all products").fill("5");
        await page.getByRole("button", { name: "Apply" }).click();
        await page.getByRole("button", { name: "Save draft" }).click();
        await page.getByRole("link", { name: "Easter" }).click();
        await page.getByRole("button", { name: "Delete draft" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Delete draft" }).click();
        await expect(page.getByText("Draft deleted")).toBeVisible();
        await expect(page.getByRole("link", { name: "Easter" })).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Pays the usual price again, on a phone too",
      run: async () => {
        await shows(shopper, "/products/ruby-curl", "₦100,000");
        await expect(shopper.locator("main s")).toHaveCount(0);
        await expectUsable({ page: shopper, errors: watchErrors(shopper) }, "/products/ruby-curl");
      },
    },
  ],
);
