import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { addToBag, ADDRESS, fillCheckout, payButton, seedProduct, signInAsOwner } from "../support/world";

const refundPage = async (page: Page) => {
  await page.goto("/admin/finance/refunds");
  await page.getByText("Select order…").click();
  await page.getByRole("option", { name: /Ada Obi/ }).click();
  await expect(page.getByText(/Product remaining/)).toBeVisible();
};

uatJourney(
  {
    folder: __dirname,
    title: "Orders and refunds",
    purpose: "The owner sees a paid order, refunds part of it, then the delivery, and the finance summary agrees.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Shopper",
      title: "Buys it",
      run: async ({ newVisitor }) => {
        const shopper = await newVisitor();
        await addToBag(shopper, "amber-wave");
        await shopper.getByRole("dialog", { name: /Your bag/ }).getByRole("button", { name: /Checkout/ }).click();
        await fillCheckout(shopper);
        await payButton(shopper).click();
        await shopper.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(shopper.getByText("Order confirmed")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Sees the order on the overview and opens it",
      run: async ({ page }) => {
        await signInAsOwner(page);
        const row = page.getByRole("row").filter({ hasText: ADDRESS.name });
        await expect(row).toContainText("₦93,500");
        await expect(row).toContainText("paid");
        await row.getByRole("link").click();
        await expect(page.getByText(/Amber Wave/).first()).toBeVisible();
        await expect(page.getByText(ADDRESS.street).first()).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Refunds ₦20,000 of the product",
      run: async ({ page }) => {
        await refundPage(page);
        await page.getByPlaceholder("e.g. 1500.00").fill("20000");
        await page.getByRole("button", { name: /refund/i }).last().click();
        await expect(page.getByText(/Product remaining: ₦70,000/)).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Is stopped from refunding more than is left",
      run: async ({ page }) => {
        await refundPage(page);
        await page.getByPlaceholder("e.g. 1500.00").fill("80000");
        await page.getByRole("button", { name: /refund/i }).last().click();
        await expect(page.getByText(/Invalid product refund amount/)).toBeVisible();
        await expect(page.getByText(/Product remaining: ₦70,000/)).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Refunds the delivery only, and the product amount does not move",
      run: async ({ page }) => {
        await refundPage(page);
        await page.getByLabel("Refund remaining shipping").click();
        await page.getByRole("button", { name: /refund/i }).last().click();
        await expect(page.getByText(/Shipping remaining: ₦0/)).toBeVisible();
        await expect(page.getByText(/Product remaining: ₦70,000/)).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Sees ₦23,500 in refunds on the finance summary",
      run: async ({ page }) => {
        await page.goto("/admin/finance");
        await expect(page.getByText("₦23,500", { exact: false }).first()).toBeVisible();
        await expect(page.getByText("₦70,000", { exact: false }).first()).toBeVisible();
      },
    },
  ],
);
