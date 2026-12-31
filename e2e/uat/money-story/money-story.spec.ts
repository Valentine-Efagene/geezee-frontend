import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { sql, urls } from "../support/stack";
import { addToBag, fillCheckout, payButton, seedProduct, signInAsOwner, statementLine } from "../support/world";

const chart = (page: Page) => page.getByRole("heading", { name: "Net revenue · last 7 days" }).locator("..");

const refundForm = async (page: Page) => {
  await page.goto("/admin/finance/refunds");
  await page.getByText("Select order…").click();
  await page.getByRole("option", { name: /Bola Ade/ }).click();
};

const finishRefund = async (page: Page) => {
  await page.getByRole("button", { name: "Send refund" }).click();
  await expect(page.getByText(/Sent to Paystack/)).toBeVisible();
  expect(await (await fetch(`${urls.providers}/refunds/finish`)).json()).toEqual({ finished: 1 });
};

uatJourney(
  {
    folder: __dirname,
    title: "One money story",
    purpose: "Every screen tells the owner the same thing: what came in, what went back, what was kept, what Paystack took, and where the rest is.",
  },
  [
    {
      actor: "Setup",
      title: "Put one ₦100 wig in the shop, with free delivery",
      run: async () => {
        await seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 100, stock: 5 }] });
        sql("update shop_settings set default_delivery_fee_kobo=0");
      },
    },
    {
      actor: "Shopper",
      title: "Two people each buy it",
      run: async ({ newVisitor }) => {
        for (const name of ["Ada Obi", "Bola Ade"]) {
          const shopper = await newVisitor();
          await addToBag(shopper, "amber-wave");
          await shopper.goto("/checkout");
          await fillCheckout(shopper, { name });
          await payButton(shopper).click();
          await shopper.getByRole("button", { name: "Pay with a good card" }).click();
          await expect(shopper.getByText("Order confirmed")).toBeVisible();
        }
      },
    },
    {
      actor: "Owner",
      title: "Refunds one of them less 10% restocking, and Paystack sends the ₦90",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await refundForm(page);
        await page.getByLabel(/less the restocking %/).click();
        await page.getByLabel(/Product restocking %/).fill("10");
        await finishRefund(page);
      },
    },
    {
      actor: "Owner",
      title: "Sees ₦110 for today on the overview, and how it was reached",
      run: async ({ page }) => {
        await page.goto("/admin");
        const card = page.getByText("Net revenue today").locator("..");
        await expect(card).toContainText("₦110.00");
        await expect(card).toContainText("₦200.00 from 2 paid orders, less ₦90.00 refunded.");
        await expect(page.getByText("Sales before refunds and Paystack fees.", { exact: false })).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Reads the same ₦110 on the summary, down to what is left and where it is",
      run: async ({ page }) => {
        await page.goto("/admin/finance");
        await expect(statementLine(page, "Money collected")).toContainText("₦200.00");
        await expect(statementLine(page, "Refunds")).toContainText("−₦90.00");
        await expect(statementLine(page, "Net revenue")).toContainText("₦110.00");
        await expect(statementLine(page, "Net revenue")).toContainText("Includes ₦10.00 kept as restocking");
        await expect(statementLine(page, "Paystack fees")).toContainText("−₦3.00");
        await expect(statementLine(page, "Revenue after fees")).toContainText("₦107.00");
        await expect(statementLine(page, "Held by Paystack")).toContainText("₦107.00");
        await expect(statementLine(page, "In your bank")).toContainText("₦0.00");
        await expect(statementLine(page, "Together")).toContainText("₦107.00");
      },
    },
    {
      actor: "Owner",
      title: "Sees ₦110 under today's bar, not ₦0k",
      run: async ({ page }) => {
        const days = chart(page).getByRole("listitem");
        await expect(days).toHaveCount(7);
        await expect(days.last()).toContainText("₦110");
        await expect(days.first()).toContainText("₦0");
        await expect(chart(page)).not.toContainText("₦0k");
        await expect(chart(page)).toContainText("₦110.00");
      },
    },
    {
      actor: "Owner",
      title: "Sees ₦10 kept in the refunds list and the orders list",
      run: async ({ page }) => {
        await page.goto("/admin/finance/refunds");
        const refunds = page.getByRole("region", { name: "Refunds" });
        await expect(refunds.getByRole("row").nth(1)).toContainText("₦10.00 kept as restocking");
        await expect(page.getByText("1 refund · ₦90.00 refunded · ₦10.00 kept as restocking")).toBeVisible();
        await page.goto("/admin/finance/orders");
        await expect(page.getByRole("row").filter({ hasText: "Bola Ade" })).toContainText("₦10.00 kept as restocking");
      },
    },
    {
      actor: "Setup",
      title: "The refund was recorded against the bank by an earlier version, then corrected",
      run: async () => {
        sql(`
          update journal_lines set account_id=(select id from ledger_accounts where code='1200')
            where credit_kobo>0 and entry_id=(select id from journal_entries where kind='order_refund');
          insert into journal_entries(id,reference,kind,description,metadata)
            select 'fix','refund-correction:'||id,'ledger_adjustment','Paystack refund moved',jsonb_build_object('orderId',order_id,'refundId',id) from order_refunds;
          insert into journal_lines(id,entry_id,account_id,debit_kobo,credit_kobo)
            select 'fix-'||code,'fix',id,case code when '1200' then 9000 else 0 end,case code when '1100' then 9000 else 0 end
            from ledger_accounts where code in ('1100','1200');
        `);
      },
    },
    {
      actor: "Owner",
      title: "Opens the order and sees how its money adds up, with the correction explained",
      run: async ({ page }) => {
        await page.getByRole("row").filter({ hasText: "Bola Ade" }).getByRole("link").click();
        await expect(statementLine(page, "Customer paid")).toContainText("₦100.00");
        await expect(statementLine(page, "Net revenue")).toContainText("Includes ₦10.00 kept as restocking.");
        await expect(statementLine(page, "Paystack fee")).toContainText("−₦1.50");
        await expect(statementLine(page, "Left after the fee")).toContainText("₦8.50");
        await expect(page.getByText(/Can still be refunded: product ₦10\.00/)).toBeVisible();
        await expect(page.getByRole("article")).toHaveCount(4);
        const correction = page.getByRole("article").filter({ hasText: "Correction" });
        await expect(correction).toContainText("No money moved.");
        await expect(correction).toContainText("Held by Paystack");
      },
    },
    {
      actor: "Owner",
      title: "Finds every account explained, and the totals fitting together",
      run: async ({ page }) => {
        await page.goto("/admin/finance/accounts");
        await expect(page.getByRole("row").filter({ hasText: "1100" })).toContainText("Held by Paystack");
        await expect(page.getByText("money you have (₦107.00) = money collected (₦200.00) less money taken off (₦93.00)", { exact: false })).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Refunds the ₦10 that was kept, and it is no longer shown as kept",
      run: async ({ page }) => {
        await refundForm(page);
        await page.getByLabel("Refund full remaining product").click();
        await expect(page.getByText("Amount to refund: ₦10.00")).toBeVisible();
        await finishRefund(page);
        await page.goto("/admin/finance");
        await expect(statementLine(page, "Net revenue")).toContainText("₦100.00");
        await expect(page.getByText(/kept as restocking/)).toHaveCount(0);
      },
    },
    {
      actor: "Owner",
      title: "Syncs the payout, and all that is left is in the bank",
      run: async ({ page }) => {
        await fetch(`${urls.providers}/payout`);
        await page.goto("/admin/finance/settlements");
        await page.getByRole("button", { name: "Sync Paystack settlements" }).click();
        await expect(page.getByText(/1 posted, 0 already booked, 0 skipped/)).toBeVisible();
        await expect(page.getByText("Paystack paid ₦97.00 into your bank, after taking back ₦100.00 for refunds.")).toBeVisible();
        await page.goto("/admin/finance");
        await expect(statementLine(page, "Held by Paystack")).toContainText("₦0.00");
        await expect(statementLine(page, "In your bank")).toContainText("₦97.00");
        await expect(statementLine(page, "Revenue after fees")).toContainText("₦97.00");
      },
    },
  ],
);
