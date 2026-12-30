import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { addToBag, fillCheckout, openInbox, OWNER, payButton, seedProduct, signInAsOwner, statementLine, urls } from "../support/world";

async function pick(page: Page, filter: string, option: string) {
  await page.getByRole("combobox", { name: new RegExp(`^${filter}`) }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

uatJourney(
  {
    folder: __dirname,
    title: "Finance",
    purpose: "The owner is told about a sale, brings Paystack's payout into the books, and can trace every naira.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Shopper",
      title: "Buys it for ₦93,500 with delivery",
      run: async ({ page }) => {
        await addToBag(page, "amber-wave");
        await page.goto("/checkout");
        await fillCheckout(page);
        await payButton(page).click();
        await page.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(page.getByText("Order confirmed")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Gets an email saying what sold, to whom, and where it is going",
      run: async ({ context }) => {
        const mail = await openInbox(context, OWNER, /new order/i);
        for (const text of ["Amber Wave", "Ada Obi", "93,500", "12 Admiralty Way"]) {
          await expect(mail.locator("article")).toContainText(text);
        }
        await mail.close();
      },
    },
    {
      actor: "Owner",
      title: "Sees the sale on the finance summary, with the average order",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.goto("/admin/finance");
        await expect(page.getByText("1 paid order, ₦93,500.00 on average, delivery included.")).toBeVisible();
        await expect(page.getByText(/Payment received/)).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Sees Paystack's ₦1,402.50 fee straight away, and what is left after it",
      run: async ({ page }) => {
        await expect(statementLine(page, "Money collected")).toContainText("₦93,500.00");
        await expect(statementLine(page, "Net revenue")).toContainText("₦93,500.00");
        await expect(statementLine(page, "Paystack fees")).toContainText("−₦1,402.50");
        await expect(statementLine(page, "Revenue after fees")).toContainText("₦92,097.50");
        await expect(statementLine(page, "Held by Paystack")).toContainText("₦92,097.50");
        await expect(statementLine(page, "In your bank")).toContainText("₦0.00");
        await expect(page.getByText(/Paystack fee — /)).toBeVisible();
        await expect(page.getByText("Paystack kept ₦1,402.50 for taking this payment.")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Narrows it to this month, then to chosen dates",
      run: async ({ page }) => {
        await page.getByRole("button", { name: "This month" }).click();
        await expect(page.getByText("1 paid order, ₦93,500.00 on average, delivery included.")).toBeVisible();
        await page.getByRole("button", { name: /change dates/ }).click();
        const calendar = page.getByRole("dialog");
        await calendar.getByRole("button", { name: /Go to the Previous Month/i }).click();
        const day = (n: number) => calendar.getByRole("button", { name: new RegExp(`\\b${n}(st|nd|rd|th)?,`) }).first();
        await day(10).click();
        await expect(calendar.getByText("Now choose the last day")).toBeVisible();
        await day(12).click();
        await expect(calendar).toHaveCount(0);
        await expect(page.getByText("No paid orders in this period.")).toBeVisible();
        await page.getByRole("button", { name: "All time" }).click();
        await expect(page.getByText("1 paid order, ₦93,500.00 on average, delivery included.")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Finds the paid order in the list and opens it",
      run: async ({ page }) => {
        await page.goto("/admin/finance/orders");
        const row = page.getByRole("row").filter({ hasText: "Ada Obi" });
        await expect(row).toContainText("₦93,500");
        await expect(row).toContainText("Not started");
        await expect(page.getByText("1 order", { exact: true })).toBeVisible();
        await row.getByRole("link").first().click();
        await expect(page).toHaveURL(/\/admin\/orders\//);
        await expect(page.getByRole("link", { name: "Send a refund" })).toBeVisible();
        await expect(page.getByText("Payment", { exact: false }).first()).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Syncs before any payout and is told there is nothing yet",
      run: async ({ page }) => {
        await page.goto("/admin/finance/settlements");
        await expect(page.getByText(/No settlements have been synced yet/)).toBeVisible();
        await expect(page.getByText("After the next payouts").locator("..")).toContainText("₦92,097.50");
        await page.getByRole("button", { name: "Sync Paystack settlements" }).click();
        await expect(page.getByText(/Synced 0 settlement/)).toBeVisible();
      },
    },
    {
      actor: "Setup",
      title: "Paystack pays out, less its fee",
      run: async () => {
        expect((await (await fetch(`${urls.providers}/payout`)).json()).total).toBe(9_350_000);
      },
    },
    {
      actor: "Owner",
      title: "Syncs the payout, and syncing again does not count it twice",
      run: async ({ page }) => {
        const sync = page.getByRole("button", { name: "Sync Paystack settlements" });
        await sync.click();
        await expect(page.getByText(/1 posted, 0 already booked/)).toBeVisible();
        await expect(page.getByText("₦92,097.50").first()).toBeVisible();
        await sync.click();
        await expect(page.getByText(/0 posted, 1 already booked/)).toBeVisible();
        await expect(page.getByText("1 synced")).toBeVisible();
        await expect(page.getByText("Paystack has nothing left to pay out.")).toBeVisible();
        await page.goto("/admin/finance/accounts");
        await expect(page.getByRole("row").filter({ hasText: "5100" })).toContainText("₦1,402.50");
      },
    },
    {
      actor: "Owner",
      title: "Goes from the bank account to its journal, and filters by type",
      run: async ({ page }) => {
        await page.goto("/admin/finance/accounts");
        const bank = page.getByRole("row").filter({ hasText: "1200" });
        await expect(bank).toContainText("₦92,097.50");
        await bank.getByRole("link", { name: "Journal" }).click();
        await expect(page.getByRole("article")).toHaveCount(1);
        await expect(page.getByRole("article")).toContainText("Paystack paid ₦92,097.50 into your bank.");
        await pick(page, "Account", "All accounts");
        await expect(page.getByRole("article")).toHaveCount(3);
        await pick(page, "Type", "Payments");
        await expect(page.getByRole("article")).toHaveCount(1);
        await pick(page, "Type", "Paystack fees");
        await expect(page.getByRole("article")).toHaveCount(1);
        await expect(page.getByRole("article")).toContainText("Paystack fee — Order");
        await pick(page, "Type", "Refunds");
        await expect(page.getByText("No journal entries match.")).toBeVisible();
      },
    },
  ],
);
