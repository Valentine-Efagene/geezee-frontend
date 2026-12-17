import { expect } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { addToBag, ADDRESS, fillCheckout, openInbox, payButton, seedProduct, sql } from "../support/world";

uatJourney(
  {
    folder: __dirname,
    title: "Payment retry",
    purpose: "Payments often fail the first time. A shopper can go back, fix a mistake, or try another card without losing the order or being charged for two.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop with a single piece left",
      run: () => seedProduct("last-one", "Last One", { variants: [{ length: "18", naira: 90_000, stock: 1 }] }),
    },
    {
      actor: "Shopper",
      title: "Reaches Paystack, then goes back to the checkout",
      run: async ({ page }) => {
        await addToBag(page, "last-one");
        await page.getByRole("dialog", { name: /Your bag/ }).getByRole("button", { name: /Checkout/ }).click();
        await fillCheckout(page);
        await payButton(page).click();
        await expect(page.getByRole("heading", { name: "Pay ₦93,500" })).toBeVisible();
        await page.goBack();
        await expect(page).toHaveURL(/\/checkout$/);
      },
    },
    {
      actor: "Shopper",
      title: "Corrects the address and phone, and reaches Paystack again",
      run: async ({ page }) => {
        await page.goto("/checkout");
        await fillCheckout(page, { phone: "08099999999", state: "Oyo", area: "Ibadan", street: "1 Ring Road" });
        await payButton(page).click();
        await expect(page.getByRole("heading", { name: "Pay ₦93,500" })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Has one card declined, pays with another and sees the order confirmed",
      run: async ({ page }) => {
        await page.getByRole("button", { name: "Pay with a declined card" }).click();
        await expect(page.getByRole("alert")).toContainText("declined");
        await page.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(page.getByText("Order confirmed")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Gets an email with the corrected address",
      run: async ({ context }) => {
        const mail = await openInbox(context, ADDRESS.email, /order/i);
        await expect(mail.locator("article")).toContainText("1 Ring Road");
        await mail.close();
      },
    },
    {
      actor: "Setup",
      title: "Confirm there is one paid order and no stock left",
      run: async () => {
        expect(sql("select string_agg(status::text, ',') from orders")).toBe("paid");
        expect(sql("select stock from product_variants")).toBe("0");
      },
    },
    {
      actor: "Setup",
      title: "Add a second wig",
      run: () => seedProduct("second-chance", "Second Chance", { variants: [{ length: "20", naira: 100_000, stock: 1 }] }),
    },
    {
      actor: "Shopper",
      title: "Leaves Paystack without paying and is told no payment has arrived",
      run: async ({ page }) => {
        await addToBag(page, "second-chance");
        await page.getByRole("dialog", { name: /Your bag/ }).getByRole("button", { name: /Checkout/ }).click();
        await fillCheckout(page);
        await payButton(page).click();
        await expect(page.getByRole("heading", { name: /^Pay/ })).toBeVisible();
        await page.goto(`/checkout/complete?reference=${page.url().split("/").pop()}`);
        await expect(page.getByText(/have not received your payment yet/)).toBeVisible({ timeout: 30_000 });
        await page.getByRole("link", { name: "go back to checkout" }).click();
        await expect(page).toHaveURL(/\/checkout$/);
      },
    },
    {
      actor: "Shopper",
      title: "Gives up after a declined card and is told the order was not paid",
      run: async ({ page }) => {
        await fillCheckout(page);
        await payButton(page).click();
        await page.getByRole("button", { name: "Pay with a declined card" }).click();
        await expect(page.getByRole("alert")).toContainText("declined");
        const reference = page.url().split("/").pop();
        await page.goto(`/checkout/complete?reference=${reference}`);
        await expect(page.getByText("Payment did not go through")).toBeVisible();
        await page.getByRole("link", { name: "Try again" }).click();
        await expect(page).toHaveURL(/\/checkout$/);
      },
    },
    {
      actor: "Shopper",
      title: "Tries again with the same bag and gets a new order",
      run: async ({ page }) => {
        await fillCheckout(page);
        await payButton(page).click();
        await page.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(page.getByText("Order confirmed")).toBeVisible();
        await expect(page.getByText("₦103,500")).toBeVisible();
      },
    },
    {
      actor: "Setup",
      title: "Add a third wig",
      run: () => seedProduct("late-news", "Late News", { variants: [{ length: "22", naira: 110_000, stock: 1 }] }),
    },
    {
      actor: "Shopper",
      title: "Has one card declined, pays with another, and sees the order confirmed before Paystack tells the shop",
      run: async ({ page }) => {
        await addToBag(page, "late-news");
        await page.getByRole("dialog", { name: /Your bag/ }).getByRole("button", { name: /Checkout/ }).click();
        await fillCheckout(page);
        await payButton(page).click();
        await page.getByRole("button", { name: "Pay with a declined card" }).click();
        await expect(page.getByRole("alert")).toContainText("declined");
        await page.getByRole("button", { name: "Pay, but tell the shop late" }).click();
        await expect(page.getByText("Order confirmed")).toBeVisible();
        await expect(page.getByText("₦113,500")).toBeVisible();
      },
    },
  ],
);
