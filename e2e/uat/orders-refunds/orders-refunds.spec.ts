import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { urls } from "../support/stack";
import { addToBag, ADDRESS, fillCheckout, payButton, seedProduct, signInAsOwner } from "../support/world";

const paystackFinishes = async () => {
  expect(await (await fetch(`${urls.providers}/refunds/finish`)).json()).toEqual({ finished: 1 });
};
const sendRefund = (page: Page) => page.getByRole("button", { name: "Send refund" }).click();

const typeAmount = async (page: Page, naira: string) => {
  await page.getByLabel("Refund a set amount").click();
  await page.getByLabel("Product refund (₦)").fill(naira);
};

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
      title: "Starts a refund with no restocking fee suggested, and sees what can't be returned",
      run: async ({ page }) => {
        await refundPage(page);
        await expect(page.getByText("Items marked final sale")).toBeVisible();
        await expect(page.getByLabel(/Product restocking %/)).toHaveValue("");
      },
    },
    {
      actor: "Owner",
      title: "Sets a restocking fee, finds it filled in on the refund, edits it, and sees each amount before sending",
      run: async ({ page }) => {
        await page.goto("/admin/settings");
        await page.getByLabel(/^Restocking fee/).fill("10");
        await page.getByLabel("What can't be returned").fill("Worn units\nCut lace");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Settings saved")).toBeVisible();
        await refundPage(page);
        await expect(page.getByText("Cut lace")).toBeVisible();
        const percent = page.getByLabel(/Product restocking %/);
        await expect(percent).toHaveValue("10");
        await expect(page.getByText("Nothing to refund yet.")).toBeVisible();
        await page.getByLabel(/less the restocking %/).click();
        await expect(page.getByText("Amount to refund: ₦81,000.00")).toBeVisible();
        await percent.fill("15");
        await expect(page.getByText("Amount to refund: ₦76,500.00")).toBeVisible();
        await expect(page.getByText("Restocking fee kept: ₦13,500.00")).toBeVisible();
        await typeAmount(page, "20000");
        await expect(page.getByText("Amount to refund: ₦20,000.00")).toBeVisible();
        await expect(page.getByText(/Restocking fee kept/)).toHaveCount(0);
        await page.getByLabel("Refund full remaining product").click();
        await expect(page.getByText("Amount to refund: ₦90,000.00")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Sends back ₦20,000 of the product, which waits for Paystack",
      run: async ({ page }) => {
        await refundPage(page);
        await typeAmount(page, "20000");
        await sendRefund(page);
        await expect(page.getByText(/Sent to Paystack/)).toBeVisible();
        await expect(page.getByText("Waiting for Paystack")).toBeVisible();
        await expect(page.getByText(/Product remaining: ₦90,000/)).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Cannot send a second refund while the first is waiting",
      run: async ({ page }) => {
        await refundPage(page);
        await typeAmount(page, "20000");
        await sendRefund(page);
        await expect(page.getByText(/already has a refund in progress/)).toBeVisible();
      },
    },
    { actor: "Setup", title: "Paystack returns the ₦20,000", run: paystackFinishes },
    {
      actor: "Owner",
      title: "Sees the refund went through",
      run: async ({ page }) => {
        await refundPage(page);
        await expect(page.getByRole("region", { name: "Refunds" }).getByRole("row").nth(1)).toContainText("Refunded");
        await expect(page.getByText(/Product remaining: ₦70,000/)).toBeVisible();
        await page.goto("/admin/finance/orders");
        await expect(page.getByText("Partial refund")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Is stopped from refunding more than is left",
      run: async ({ page }) => {
        await refundPage(page);
        await typeAmount(page, "80000");
        await sendRefund(page);
        await expect(page.getByText(/more than what is left of the product price/)).toBeVisible();
        await expect(page.getByText(/Product remaining: ₦70,000/)).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Refunds the delivery only, and the product amount does not move",
      run: async ({ page }) => {
        await refundPage(page);
        await page.getByLabel("Refund remaining shipping").click();
        await sendRefund(page);
        await expect(page.getByText(/Sent to Paystack/)).toBeVisible();
        await paystackFinishes();
        await refundPage(page);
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
        await expect(page.getByText("−₦20,000", { exact: false })).toBeVisible();
      },
    },
    {
      actor: "Setup",
      title: "Paystack pays out, less its fee and the refunds",
      run: async () => {
        expect(await (await fetch(`${urls.providers}/payout`)).json()).toEqual({ total: 9_350_000, fees: 140_250, deducted: 2_350_000 });
      },
    },
    {
      actor: "Owner",
      title: "Sees refunds come off clearing, syncs the payout, and the bank shows what Paystack paid",
      run: async ({ page }) => {
        const account = (code: string) => page.getByRole("row").filter({ hasText: code });
        await page.goto("/admin/finance/accounts");
        await expect(account("1100")).toContainText("₦68,597.50");
        await expect(account("1200")).toContainText("₦0.00");
        await page.goto("/admin/finance/settlements");
        await page.getByRole("button", { name: "Sync Paystack settlements" }).click();
        await expect(page.getByText(/1 posted, 0 already booked, 0 skipped/)).toBeVisible();
        await expect(page.getByText("Paystack has nothing left to pay out.")).toBeVisible();
        await page.goto("/admin/finance/accounts");
        await expect(account("1100")).toContainText("₦0.00");
        await expect(account("1200")).toContainText("₦68,597.50");
      },
    },
    {
      actor: "Owner",
      title: "Refunds the rest, and the order shows as refunded",
      run: async ({ page }) => {
        await refundPage(page);
        await page.getByLabel("Refund full remaining product").click();
        await sendRefund(page);
        await expect(page.getByText(/Sent to Paystack/)).toBeVisible();
        await paystackFinishes();
        await page.goto("/admin/finance/orders");
        const row = page.getByRole("row").filter({ hasText: ADDRESS.name });
        await expect(row.getByText("Refunded", { exact: true })).toBeVisible();
        await row.getByRole("link").click();
        await expect(page.getByText(/Status: paid · Refunded/i)).toBeVisible();
        await expect(page.getByRole("link", { name: "Send another refund" })).toBeVisible();
      },
    },
  ],
);
