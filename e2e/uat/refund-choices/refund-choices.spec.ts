import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { urls } from "../support/stack";
import { addToBag, fillCheckout, payButton, seedProduct, signInAsOwner } from "../support/world";

/** One order for each restocking fee setting, so each delivery-only refund starts with the full product price unrefunded. */
const SHOPPERS = { unset: "Ada Obi", zero: "Bola Ade", ten: "Chi Eze" };

const openOrder = async (page: Page, name: string) => {
  await page.goto("/admin/finance/refunds");
  await page.getByText("Select order…").click();
  await page.getByRole("option", { name: new RegExp(name) }).click();
  await expect(page.getByText(/Product remaining: ₦90,000/)).toBeVisible();
};
const sendRefund = (page: Page) => page.getByRole("button", { name: "Send refund" }).click();
const percent = (page: Page) => page.getByLabel(/Product restocking %/);

const setRestockingFee = async (page: Page, value: string) => {
  await page.goto("/admin/settings");
  await page.getByLabel(/^Restocking fee/).fill(value);
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText("Settings saved")).toBeVisible();
};

const refusesNothingChosen = async (page: Page) => {
  await expect(page.getByText("Nothing to refund yet.")).toBeVisible();
  await sendRefund(page);
  await expect(page.getByRole("alert").filter({ hasText: "Choose a product refund" })).toBeVisible();
  await expect(page.getByText(/Sent to Paystack/)).toHaveCount(0);
};

const refundsDeliveryOnly = async (page: Page, name: string) => {
  await page.getByLabel("Refund remaining shipping").click();
  await expect(page.getByText("Amount to refund: ₦3,500.00")).toBeVisible();
  await expect(page.getByText("Product ₦0.00 + shipping ₦3,500.00")).toBeVisible();
  await sendRefund(page);
  await expect(page.getByText(/Sent to Paystack/)).toBeVisible();
  // One refund was waiting, so the refused attempt before it sent nothing.
  expect(await (await fetch(`${urls.providers}/refunds/finish`)).json()).toEqual({ finished: 1 });
  await openOrder(page, name);
  await expect(page.getByText(/Shipping remaining: ₦0/)).toBeVisible();
  const row = page.getByRole("region", { name: "Refunds" }).getByRole("row").filter({ hasText: name });
  await expect(row).toHaveCount(1);
  await expect(row).toContainText("₦0.00");
  await expect(row).toContainText("₦3,500.00");
};

uatJourney(
  {
    folder: __dirname,
    title: "Choosing what to refund",
    purpose: "The product price goes back only when the owner chooses it, whatever the restocking fee is, and the amount is shown first.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Shopper",
      title: "Three people each buy it",
      run: async ({ newVisitor }) => {
        for (const name of Object.values(SHOPPERS)) {
          const shopper = await newVisitor();
          await addToBag(shopper, "amber-wave");
          await shopper.getByRole("dialog", { name: /Your bag/ }).getByRole("button", { name: /Checkout/ }).click();
          await fillCheckout(shopper, { name, email: `${name.split(" ")[0].toLowerCase()}@example.test` });
          await payButton(shopper).click();
          await shopper.getByRole("button", { name: "Pay with a good card" }).click();
          await expect(shopper.getByText("Order confirmed")).toBeVisible();
        }
      },
    },
    {
      actor: "Owner",
      title: "With no restocking fee set, is refused with nothing chosen, then refunds only the delivery",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await openOrder(page, SHOPPERS.unset);
        await expect(percent(page)).toHaveValue("");
        await refusesNothingChosen(page);
        await refundsDeliveryOnly(page, SHOPPERS.unset);
      },
    },
    {
      actor: "Owner",
      title: "With the fee at 0, is refused with nothing chosen, then refunds only the delivery",
      run: async ({ page }) => {
        await setRestockingFee(page, "0");
        await openOrder(page, SHOPPERS.zero);
        await expect(percent(page)).toHaveValue("");
        await refusesNothingChosen(page);
        await refundsDeliveryOnly(page, SHOPPERS.zero);
      },
    },
    {
      actor: "Owner",
      title: "With the fee at 10, is refused with nothing chosen, then refunds only the delivery",
      run: async ({ page }) => {
        await setRestockingFee(page, "10");
        await openOrder(page, SHOPPERS.ten);
        await expect(percent(page)).toHaveValue("10");
        await refusesNothingChosen(page);
        await refundsDeliveryOnly(page, SHOPPERS.ten);
      },
    },
    {
      actor: "Owner",
      title: "Chooses the product refund, and the 10% fee is kept back from it",
      run: async ({ page }) => {
        await openOrder(page, SHOPPERS.ten);
        await expect(percent(page)).toHaveValue("10");
        await page.getByLabel(/less the restocking %/).click();
        await expect(page.getByText("Amount to refund: ₦81,000.00")).toBeVisible();
        await expect(page.getByText("Restocking fee kept: ₦9,000.00")).toBeVisible();
        await sendRefund(page);
        await expect(page.getByText(/Sent to Paystack/)).toBeVisible();
        expect(await (await fetch(`${urls.providers}/refunds/finish`)).json()).toEqual({ finished: 1 });
        await page.goto("/admin/finance/refunds");
        await expect(page.getByRole("region", { name: "Refunds" }).getByRole("row").nth(1)).toContainText("₦81,000.00");
      },
    },
  ],
);
